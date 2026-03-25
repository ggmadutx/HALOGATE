/**
 * Cross-Framework Control Mappings
 * 
 * Pre-defined mappings between equivalent controls across compliance frameworks.
 * These mappings help organizations understand how implementing one control
 * can satisfy requirements across multiple frameworks simultaneously.
 */

export interface CrossMapping {
  sourceFramework: string;
  sourceControlId: string;
  targetFramework: string;
  targetControlId: string;
  mappingStrength: 'strong' | 'moderate' | 'weak';
  notes?: string;
}

/**
 * Static cross-framework mappings based on industry-standard control equivalencies
 */
export const CROSS_MAPPINGS: CrossMapping[] = [
  // SOC2 <-> ISO27001 Mappings (Access Control)
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.1', mappingStrength: 'strong', notes: 'Logical access controls' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.2', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.2', mappingStrength: 'strong', notes: 'User access provisioning' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.3', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.4', mappingStrength: 'strong', notes: 'Access control enforcement' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.6', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.13.1', mappingStrength: 'moderate', notes: 'Network security' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.7', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.4', mappingStrength: 'strong', notes: 'Transmission security' },
  
  // SOC2 <-> ISO27001 Mappings (Monitoring)
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC7.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.1', mappingStrength: 'strong', notes: 'Security operations' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC7.2', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.4', mappingStrength: 'strong', notes: 'Logging and monitoring' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC7.3', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.16.1', mappingStrength: 'strong', notes: 'Incident management' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC7.4', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.16.1', mappingStrength: 'moderate', notes: 'Incident response' },
  
  // SOC2 <-> ISO27001 Mappings (Risk & Change)
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC3.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.6.1', mappingStrength: 'strong', notes: 'Risk assessment' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC3.2', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.6.1', mappingStrength: 'moderate', notes: 'Risk treatment' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC8.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.1', mappingStrength: 'strong', notes: 'Change management' },
  
  // GDPR <-> ISO27001 Mappings
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.5.1', mappingStrength: 'moderate', notes: 'Security policies' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.8.2', mappingStrength: 'strong', notes: 'Data classification' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-2', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.10.1', mappingStrength: 'strong', notes: 'Encryption' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art33-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.16.1', mappingStrength: 'strong', notes: 'Breach notification' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art35-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.6.1', mappingStrength: 'strong', notes: 'Privacy impact assessment' },
  
  // GDPR <-> SOC2 Mappings
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art5-1f', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Integrity and confidentiality' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art17-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.5', mappingStrength: 'moderate', notes: 'Data deletion' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art25-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC5.1', mappingStrength: 'strong', notes: 'Privacy by design' },
  
  // HIPAA <-> SOC2 Mappings
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-a1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Access control' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-b', targetFramework: 'SOC2', targetControlId: 'SOC2-CC7.2', mappingStrength: 'strong', notes: 'Audit controls' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-c1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.7', mappingStrength: 'strong', notes: 'Integrity controls' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-d', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Authentication' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-e1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.7', mappingStrength: 'strong', notes: 'Transmission security' },
  
  // HIPAA <-> ISO27001 Mappings
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.6.1', mappingStrength: 'strong', notes: 'Risk analysis' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a3', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.7.1', mappingStrength: 'strong', notes: 'Workforce security' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a4', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.2', mappingStrength: 'strong', notes: 'Access management' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a5', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.7.2', mappingStrength: 'moderate', notes: 'Security awareness' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a6', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.16.1', mappingStrength: 'strong', notes: 'Incident procedures' },
  
  // PCI-DSS <-> SOC2 Mappings
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-1.1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.6', mappingStrength: 'strong', notes: 'Firewall configuration' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-3.4', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.7', mappingStrength: 'strong', notes: 'Data encryption' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-7.1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Access restriction' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-8.1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'User identification' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-10.1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC7.2', mappingStrength: 'strong', notes: 'Audit trails' },
  
  // PCI-DSS <-> ISO27001 Mappings
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-1.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.13.1', mappingStrength: 'strong', notes: 'Network security' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-5.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.2', mappingStrength: 'strong', notes: 'Malware protection' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-6.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.6', mappingStrength: 'strong', notes: 'Vulnerability management' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-9.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.11.1', mappingStrength: 'strong', notes: 'Physical security' },
  
  // NIST-CSF <-> SOC2 Mappings
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-ID.AM-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC3.1', mappingStrength: 'strong', notes: 'Asset inventory' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-ID.RA-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC3.2', mappingStrength: 'strong', notes: 'Risk assessment' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-PR.AC-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Access control' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-PR.DS-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.7', mappingStrength: 'strong', notes: 'Data protection' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-DE.CM-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC7.2', mappingStrength: 'strong', notes: 'Continuous monitoring' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-RS.RP-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC7.4', mappingStrength: 'strong', notes: 'Incident response' },
  
  // NIST-CSF <-> ISO27001 Mappings
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-ID.GV-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.5.1', mappingStrength: 'strong', notes: 'Governance policy' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-PR.AT-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.7.2', mappingStrength: 'strong', notes: 'Security awareness' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-PR.IP-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.1', mappingStrength: 'strong', notes: 'Configuration management' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-DE.AE-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.4', mappingStrength: 'strong', notes: 'Anomaly detection' },
  
  // MiCA <-> DORA Mappings (Blockchain specific)
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art60-1', targetFramework: 'DORA', targetControlId: 'DORA-Art5-1', mappingStrength: 'strong', notes: 'ICT governance' },
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art63-1', targetFramework: 'DORA', targetControlId: 'DORA-Art6-1', mappingStrength: 'strong', notes: 'Risk management' },
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art67-1', targetFramework: 'DORA', targetControlId: 'DORA-Art17-1', mappingStrength: 'strong', notes: 'Incident reporting' },
  
  // MiCA <-> AML-KYC Mappings
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art68-1', targetFramework: 'AML-KYC', targetControlId: 'AML-CDD-1', mappingStrength: 'strong', notes: 'Customer due diligence' },
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art69-1', targetFramework: 'AML-KYC', targetControlId: 'AML-TM-1', mappingStrength: 'strong', notes: 'Transaction monitoring' },
  
  // VASP <-> TravelRule Mappings
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-1', targetFramework: 'TravelRule', targetControlId: 'TR-ORIG-1', mappingStrength: 'strong', notes: 'Originator information' },
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-2', targetFramework: 'TravelRule', targetControlId: 'TR-BEN-1', mappingStrength: 'strong', notes: 'Beneficiary information' },
  
  // CryptoShred <-> GDPR Mappings
  { sourceFramework: 'CryptoShred', sourceControlId: 'CS-DEK-1', targetFramework: 'GDPR', targetControlId: 'GDPR-Art17-1', mappingStrength: 'strong', notes: 'Right to erasure' },
  { sourceFramework: 'CryptoShred', sourceControlId: 'CS-PROOF-1', targetFramework: 'GDPR', targetControlId: 'GDPR-Art5-2', mappingStrength: 'moderate', notes: 'Accountability' },

  // GDPR <-> Nigeria NDPA Mappings (NDPA follows GDPR model closely)
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art5-1f', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-002', mappingStrength: 'strong', notes: 'Lawful basis for processing' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art7-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-003', mappingStrength: 'strong', notes: 'Consent requirements' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art15-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-004', mappingStrength: 'strong', notes: 'Data subject access rights' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art35-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-005', mappingStrength: 'strong', notes: 'Data protection impact assessment' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art33-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-006', mappingStrength: 'strong', notes: 'Breach notification 72hrs' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art46-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-007', mappingStrength: 'strong', notes: 'Cross-border transfer safeguards' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art25-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-011', mappingStrength: 'strong', notes: 'Privacy by design' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art30-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-012', mappingStrength: 'strong', notes: 'Records of processing' },

  // GDPR <-> Kenya DPA Mappings (Kenya DPA modeled on GDPR)
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art5-1f', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-002', mappingStrength: 'strong', notes: 'Processing principles' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art7-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-003', mappingStrength: 'strong', notes: 'Consent management' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art15-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-004', mappingStrength: 'strong', notes: 'Data subject rights' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art35-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-005', mappingStrength: 'strong', notes: 'DPIA requirements' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art33-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-006', mappingStrength: 'strong', notes: 'Breach notification 72hrs' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art46-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-007', mappingStrength: 'strong', notes: 'Cross-border transfers' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-012', mappingStrength: 'strong', notes: 'Security measures' },

  // GDPR <-> Ghana DPA Mappings
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art5-1f', targetFramework: 'GH-DPA', targetControlId: 'gh-dpa-002', mappingStrength: 'moderate', notes: 'Data protection principles' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art7-1', targetFramework: 'GH-DPA', targetControlId: 'gh-dpa-003', mappingStrength: 'moderate', notes: 'Consent and notification' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art15-1', targetFramework: 'GH-DPA', targetControlId: 'gh-dpa-004', mappingStrength: 'moderate', notes: 'Data subject access' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-1', targetFramework: 'GH-DPA', targetControlId: 'gh-dpa-005', mappingStrength: 'moderate', notes: 'Security safeguards' },

  // POPIA <-> NDPA Mappings (South Africa - Nigeria data protection alignment)
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-002', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-002', mappingStrength: 'strong', notes: 'Accountability and lawful processing' },
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-003', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-003', mappingStrength: 'strong', notes: 'Processing limitation and consent' },
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-008', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-006', mappingStrength: 'strong', notes: 'Security safeguards and breach' },
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-010', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-007', mappingStrength: 'moderate', notes: 'Cross-border data transfers' },

  // POPIA <-> Kenya DPA Mappings
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-002', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-002', mappingStrength: 'strong', notes: 'Processing principles' },
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-008', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-012', mappingStrength: 'strong', notes: 'Security measures' },

  // VASP <-> Nigeria SEC VASP Mappings
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-1', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-001', mappingStrength: 'strong', notes: 'VASP registration/licensing' },
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-2', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-004', mappingStrength: 'strong', notes: 'AML/CFT program' },
  { sourceFramework: 'TravelRule', sourceControlId: 'TR-ORIG-1', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-005', mappingStrength: 'strong', notes: 'Travel rule compliance' },
  { sourceFramework: 'AML-KYC', sourceControlId: 'AML-CDD-1', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-004', mappingStrength: 'strong', notes: 'Customer due diligence' },

  // VASP <-> Kenya VASP Mappings
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-1', targetFramework: 'KE-VASP', targetControlId: 'ke-vasp-001', mappingStrength: 'strong', notes: 'Dual regulator registration' },
  { sourceFramework: 'AML-KYC', sourceControlId: 'AML-CDD-1', targetFramework: 'KE-VASP', targetControlId: 'ke-vasp-005', mappingStrength: 'strong', notes: 'KYC verification' },

  // VASP <-> South Africa FSCA Mappings
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-1', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-001', mappingStrength: 'strong', notes: 'FSP licensing' },
  { sourceFramework: 'TravelRule', sourceControlId: 'TR-ORIG-1', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-002', mappingStrength: 'strong', notes: 'FATF travel rule ZAR 25K' },
  { sourceFramework: 'AML-KYC', sourceControlId: 'AML-CDD-1', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-005', mappingStrength: 'strong', notes: 'FICA compliance' },

  // Nigeria SEC VASP <-> South Africa FSCA (peer VASP frameworks)
  { sourceFramework: 'NG-SEC-VASP', sourceControlId: 'ng-vasp-005', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-002', mappingStrength: 'strong', notes: 'Travel rule (both FATF aligned)' },
  { sourceFramework: 'NG-SEC-VASP', sourceControlId: 'ng-vasp-004', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-003', mappingStrength: 'strong', notes: 'AML/CFT programs' },
  { sourceFramework: 'NG-SEC-VASP', sourceControlId: 'ng-vasp-008', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-001', mappingStrength: 'moderate', notes: 'Asset segregation and licensing' },

  // EU AI Act <-> AU Continental AI Strategy Mappings
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art6-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-001', mappingStrength: 'moderate', notes: 'Ethical AI principles' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art9-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-003', mappingStrength: 'strong', notes: 'AI impact assessment' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art10-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-002', mappingStrength: 'strong', notes: 'Data quality and bias' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art13-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-005', mappingStrength: 'strong', notes: 'Transparency and explainability' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art51-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-007', mappingStrength: 'moderate', notes: 'AI system registration' },

  // EU AI Act <-> Nigeria AI Commission Mappings
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art6-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-001', mappingStrength: 'strong', notes: 'Risk-based classification' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art9-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-002', mappingStrength: 'strong', notes: 'Impact assessment' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art51-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-003', mappingStrength: 'strong', notes: 'High-risk system registration' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art13-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-006', mappingStrength: 'strong', notes: 'Transparency obligations' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art10-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-007', mappingStrength: 'strong', notes: 'Data quality standards' },

  // AU AI Strategy <-> Nigeria AI Commission (pan-African AI governance alignment)
  { sourceFramework: 'AU-AI-Strategy', sourceControlId: 'au-ai-001', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-008', mappingStrength: 'strong', notes: 'AI governance framework' },
  { sourceFramework: 'AU-AI-Strategy', sourceControlId: 'au-ai-002', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-007', mappingStrength: 'strong', notes: 'Bias audit and data quality' },
  { sourceFramework: 'AU-AI-Strategy', sourceControlId: 'au-ai-003', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-002', mappingStrength: 'strong', notes: 'Impact assessments' },
  { sourceFramework: 'AU-AI-Strategy', sourceControlId: 'au-ai-007', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-003', mappingStrength: 'strong', notes: 'AI system registration' },

  // ── US-EU-Africa Jurisdiction Mesh Cross-Mappings ─────────────────────────
  // Mauritius VAITOS <-> MiCA (the primary Africa→EU bridge)
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-001', targetFramework: 'MiCA', targetControlId: 'MiCA-Art59.1', mappingStrength: 'strong', notes: 'Mauritius FSC VASP licence is the gateway to MiCA Article 60 third-country recognition' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-003', targetFramework: 'MiCA', targetControlId: 'MiCA-Art62.1', mappingStrength: 'strong', notes: 'Mauritius capital adequacy aligns with MiCA Article 62 prudential requirements' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-005', targetFramework: 'MiCA', targetControlId: 'MiCA-Art66.1', mappingStrength: 'strong', notes: 'VAITOS custody controls mirror MiCA Article 66 safekeeping requirements' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-006', targetFramework: 'MiCA', targetControlId: 'MiCA-Art79.1', mappingStrength: 'strong', notes: 'VAITOS ICT controls align with MiCA Article 79 and DORA principles' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-007', targetFramework: 'MiCA', targetControlId: 'MiCA-Art63.1', mappingStrength: 'strong', notes: 'VAITOS governance requirements mirror MiCA Article 63' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-004', targetFramework: 'AML-KYC', targetControlId: 'AML-CDD-1', mappingStrength: 'strong', notes: 'VAITOS FIAMLA AML programme equivalent to FATF/MiCA AML requirements' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-011', targetFramework: 'TravelRule', targetControlId: 'TR-ORIG-1', mappingStrength: 'strong', notes: 'VAITOS Travel Rule (MUR 45k threshold) equivalent to FATF Recommendation 16' },

  // South Africa FSCA <-> MiCA (secondary Africa→EU bridge)
  { sourceFramework: 'ZA-FSCA', sourceControlId: 'za-fsca-001', targetFramework: 'MiCA', targetControlId: 'MiCA-Art59.1', mappingStrength: 'moderate', notes: 'FSCA FAIS Category I crypto licence supports MiCA Article 60 third-country application' },
  { sourceFramework: 'ZA-FSCA', sourceControlId: 'za-fsca-001', targetFramework: 'MICA-TC', targetControlId: 'MiCA-TC-Art60.3', mappingStrength: 'strong', notes: 'FSCA G20/FSB standing strengthens MiCA Article 60 equivalence assessment' },
  { sourceFramework: 'ZA-FSCA', sourceControlId: 'za-fsca-002', targetFramework: 'MiCA', targetControlId: 'MiCA-Art68.1', mappingStrength: 'moderate', notes: 'FSCA conduct standards broadly align with MiCA Article 68 conduct of business' },

  // MiCA Third-Country <-> MiCA Core (the Article 60 pathway connects to main MiCA obligations)
  { sourceFramework: 'MICA-TC', sourceControlId: 'MiCA-TC-Art60.1', targetFramework: 'MiCA', targetControlId: 'MiCA-Art59.1', mappingStrength: 'strong', notes: 'Third-country ESMA registration is the non-EU equivalent of MiCA Article 59 authorisation' },
  { sourceFramework: 'MICA-TC', sourceControlId: 'MiCA-TC-Art60.7', targetFramework: 'MiCA', targetControlId: 'MiCA-Art68.1', mappingStrength: 'strong', notes: 'Third-country CASPs must apply MiCA conduct standards to EU clients' },
  { sourceFramework: 'MICA-TC', sourceControlId: 'MiCA-TC-Art60.7', targetFramework: 'MiCA', targetControlId: 'MiCA-Art72.1', mappingStrength: 'strong', notes: 'Third-country CASPs must apply MiCA conflicts of interest rules to EU clients' },
  { sourceFramework: 'MICA-TC', sourceControlId: 'MiCA-TC-Art60.7', targetFramework: 'MiCA', targetControlId: 'MiCA-Art75.1', mappingStrength: 'strong', notes: 'Third-country CASPs must apply MiCA complaint handling to EU clients' },
  { sourceFramework: 'MICA-TC', sourceControlId: 'MiCA-TC-Art61.1', targetFramework: 'MiCA', targetControlId: 'MiCA-Art59.3', mappingStrength: 'strong', notes: 'EU passport (Article 61) extends authorisation scope across all 27 member states' },

  // US Regulatory <-> MiCA (US firms seeking EU market access)
  { sourceFramework: 'US-FINCEN', sourceControlId: 'FINCEN-AML-1', targetFramework: 'MiCA', targetControlId: 'MiCA-Art68.1', mappingStrength: 'moderate', notes: 'FinCEN AML programme partially satisfies MiCA AML conduct requirements — EU-side AML supplements needed' },
  { sourceFramework: 'US-FINCEN', sourceControlId: 'FINCEN-TR-1', targetFramework: 'TravelRule', targetControlId: 'TR-ORIG-1', mappingStrength: 'strong', notes: 'FinCEN Travel Rule ($3,000 threshold) aligns with FATF Recommendation 16 implemented in MiCA' },
  { sourceFramework: 'US-GENIUS', sourceControlId: 'GENIUS-RESERVE-1', targetFramework: 'MiCA', targetControlId: 'MiCA-Art62.1', mappingStrength: 'moderate', notes: 'GENIUS Act reserve requirements for stablecoin issuers partially align with MiCA Article 62 prudential safeguards for EMT/ART issuers' },
  { sourceFramework: 'US-SEC', sourceControlId: 'SEC-CUSTODY-1', targetFramework: 'MiCA', targetControlId: 'MiCA-Art66.1', mappingStrength: 'moderate', notes: 'SEC Rule 206(4)-2 custody requirements partially align with MiCA Article 66 safekeeping — key differences in segregation model' },

  // MiCA <-> FinCEN (EU firms entering US market)
  { sourceFramework: 'MiCA', sourceControlId: 'MiCA-Art68.1', targetFramework: 'US-FINCEN', targetControlId: 'FINCEN-AML-1', mappingStrength: 'moderate', notes: 'EU MiCA-licensed CASPs entering US market must layer FinCEN BSA/AML on top of existing MiCA AML programme' },
  { sourceFramework: 'MiCA', sourceControlId: 'MiCA-Art66.1', targetFramework: 'US-OCC', targetControlId: 'OCC-CUSTODY-1', mappingStrength: 'moderate', notes: 'MiCA Article 66 custody parallels OCC bank custody requirements for US operations' },

  // Mauritius VAITOS <-> Nigeria SEC VASP (African peer VASP equivalence)
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-004', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-004', mappingStrength: 'strong', notes: 'Both VAITOS and NG-SEC VASP require FATF-compliant AML/CFT programmes' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-011', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-005', mappingStrength: 'strong', notes: 'Both implement FATF Travel Rule; threshold differs (MUR 45k vs NGN equivalent)' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-005', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-008', mappingStrength: 'strong', notes: 'Both require client asset segregation and custody controls' },

  // Mauritius VAITOS <-> Kenya VASP (East-West Africa bridge alignment)
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-004', targetFramework: 'KE-VASP', targetControlId: 'ke-vasp-005', mappingStrength: 'strong', notes: 'Both VAITOS and Kenya VASP require FATF-aligned AML/CFT with CDD/EDD' },
  { sourceFramework: 'MU-VAITOS', sourceControlId: 'MU-VAITOS-007', targetFramework: 'KE-VASP', targetControlId: 'ke-vasp-001', mappingStrength: 'moderate', notes: 'Both require governance structures with fit & proper leadership' },

  // Cross-border data bridge <-> GDPR (data flow governance)
  { sourceFramework: 'BRIDGE-DATA', sourceControlId: 'BRIDGE-DATA-001', targetFramework: 'GDPR', targetControlId: 'GDPR-Art46-1', mappingStrength: 'strong', notes: 'EU→Mauritius transfers use adequacy decision instead of Article 46 SCCs' },
  { sourceFramework: 'BRIDGE-DATA', sourceControlId: 'BRIDGE-DATA-002', targetFramework: 'GDPR', targetControlId: 'GDPR-Art46-1', mappingStrength: 'strong', notes: 'EU→SA transfers require Article 46 SCCs (no adequacy decision)' },
  { sourceFramework: 'BRIDGE-DATA', sourceControlId: 'BRIDGE-DATA-002', targetFramework: 'ZA-POPIA', targetControlId: 'popia-010', mappingStrength: 'strong', notes: 'POPIA cross-border transfer restrictions mirror GDPR Article 46 requirements' },
  { sourceFramework: 'BRIDGE-DATA', sourceControlId: 'BRIDGE-DATA-003', targetFramework: 'GDPR', targetControlId: 'GDPR-Art46-1', mappingStrength: 'strong', notes: 'EU→US transfers require DPF certification or Article 46 SCCs' },
];

/**
 * Get all mappings for a specific control
 */
export function getMappingsForControl(controlId: string): CrossMapping[] {
  return CROSS_MAPPINGS.filter(m => 
    m.sourceControlId === controlId || m.targetControlId === controlId
  );
}

/**
 * Get mappings between two specific frameworks
 */
export function getMappingsBetweenFrameworks(
  sourceFramework: string, 
  targetFramework: string
): CrossMapping[] {
  return CROSS_MAPPINGS.filter(m => 
    (m.sourceFramework === sourceFramework && m.targetFramework === targetFramework) ||
    (m.sourceFramework === targetFramework && m.targetFramework === sourceFramework)
  );
}

/**
 * Get all cross-framework mappings
 */
export function getAllCrossMappings(): CrossMapping[] {
  return [...CROSS_MAPPINGS];
}

/**
 * Get mapping statistics
 */
export function getMappingStats() {
  const frameworkPairs = new Map<string, number>();
  const frameworkCounts = new Map<string, number>();
  
  for (const mapping of CROSS_MAPPINGS) {
    const pairKey = [mapping.sourceFramework, mapping.targetFramework].sort().join('-');
    frameworkPairs.set(pairKey, (frameworkPairs.get(pairKey) || 0) + 1);
    frameworkCounts.set(mapping.sourceFramework, (frameworkCounts.get(mapping.sourceFramework) || 0) + 1);
    frameworkCounts.set(mapping.targetFramework, (frameworkCounts.get(mapping.targetFramework) || 0) + 1);
  }
  
  return {
    totalMappings: CROSS_MAPPINGS.length,
    strongMappings: CROSS_MAPPINGS.filter(m => m.mappingStrength === 'strong').length,
    moderateMappings: CROSS_MAPPINGS.filter(m => m.mappingStrength === 'moderate').length,
    weakMappings: CROSS_MAPPINGS.filter(m => m.mappingStrength === 'weak').length,
    frameworkPairCounts: Object.fromEntries(frameworkPairs),
    frameworkCounts: Object.fromEntries(frameworkCounts),
  };
}
