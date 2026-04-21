import type { CrossMapping } from "../crossMappings";

export const EU_CORE_MAPPINGS: CrossMapping[] = [
  // SOC2 <-> ISO27001 (Access Control)
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.1', mappingStrength: 'strong', notes: 'Logical access controls' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.2', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.2', mappingStrength: 'strong', notes: 'User access provisioning' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.3', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.4', mappingStrength: 'strong', notes: 'Access control enforcement' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.6', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.13.1', mappingStrength: 'moderate', notes: 'Network security' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC6.7', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.4', mappingStrength: 'strong', notes: 'Transmission security' },

  // SOC2 <-> ISO27001 (Monitoring)
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC7.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.1', mappingStrength: 'strong', notes: 'Security operations' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC7.2', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.4', mappingStrength: 'strong', notes: 'Logging and monitoring' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC7.3', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.16.1', mappingStrength: 'strong', notes: 'Incident management' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC7.4', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.16.1', mappingStrength: 'moderate', notes: 'Incident response' },

  // SOC2 <-> ISO27001 (Risk & Change)
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC3.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.6.1', mappingStrength: 'strong', notes: 'Risk assessment' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC3.2', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.6.1', mappingStrength: 'moderate', notes: 'Risk treatment' },
  { sourceFramework: 'SOC2', sourceControlId: 'SOC2-CC8.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.1', mappingStrength: 'strong', notes: 'Change management' },

  // GDPR <-> ISO27001
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.5.1', mappingStrength: 'moderate', notes: 'Security policies' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.8.2', mappingStrength: 'strong', notes: 'Data classification' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-2', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.10.1', mappingStrength: 'strong', notes: 'Encryption' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art33-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.16.1', mappingStrength: 'strong', notes: 'Breach notification' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art35-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.6.1', mappingStrength: 'strong', notes: 'Privacy impact assessment' },

  // GDPR <-> SOC2
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art5-1f', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Integrity and confidentiality' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art17-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.5', mappingStrength: 'moderate', notes: 'Data deletion' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art25-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC5.1', mappingStrength: 'strong', notes: 'Privacy by design' },

  // HIPAA <-> SOC2
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-a1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Access control' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-b', targetFramework: 'SOC2', targetControlId: 'SOC2-CC7.2', mappingStrength: 'strong', notes: 'Audit controls' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-c1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.7', mappingStrength: 'strong', notes: 'Integrity controls' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-d', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Authentication' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.312-e1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.7', mappingStrength: 'strong', notes: 'Transmission security' },

  // HIPAA <-> ISO27001
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.6.1', mappingStrength: 'strong', notes: 'Risk analysis' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a3', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.7.1', mappingStrength: 'strong', notes: 'Workforce security' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a4', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.9.2', mappingStrength: 'strong', notes: 'Access management' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a5', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.7.2', mappingStrength: 'moderate', notes: 'Security awareness' },
  { sourceFramework: 'HIPAA', sourceControlId: 'HIPAA-164.308-a6', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.16.1', mappingStrength: 'strong', notes: 'Incident procedures' },

  // PCI-DSS <-> SOC2
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-1.1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.6', mappingStrength: 'strong', notes: 'Firewall configuration' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-3.4', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.7', mappingStrength: 'strong', notes: 'Data encryption' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-7.1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Access restriction' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-8.1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'User identification' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-10.1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC7.2', mappingStrength: 'strong', notes: 'Audit trails' },

  // PCI-DSS <-> ISO27001
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-1.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.13.1', mappingStrength: 'strong', notes: 'Network security' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-5.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.2', mappingStrength: 'strong', notes: 'Malware protection' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-6.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.6', mappingStrength: 'strong', notes: 'Vulnerability management' },
  { sourceFramework: 'PCI-DSS', sourceControlId: 'PCI-DSS-9.1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.11.1', mappingStrength: 'strong', notes: 'Physical security' },

  // NIST-CSF <-> SOC2
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-ID.AM-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC3.1', mappingStrength: 'strong', notes: 'Asset inventory' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-ID.RA-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC3.2', mappingStrength: 'strong', notes: 'Risk assessment' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-PR.AC-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.1', mappingStrength: 'strong', notes: 'Access control' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-PR.DS-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC6.7', mappingStrength: 'strong', notes: 'Data protection' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-DE.CM-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC7.2', mappingStrength: 'strong', notes: 'Continuous monitoring' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-RS.RP-1', targetFramework: 'SOC2', targetControlId: 'SOC2-CC7.4', mappingStrength: 'strong', notes: 'Incident response' },

  // NIST-CSF <-> ISO27001
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-ID.GV-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.5.1', mappingStrength: 'strong', notes: 'Governance policy' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-PR.AT-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.7.2', mappingStrength: 'strong', notes: 'Security awareness' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-PR.IP-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.1', mappingStrength: 'strong', notes: 'Configuration management' },
  { sourceFramework: 'NIST-CSF', sourceControlId: 'NIST-DE.AE-1', targetFramework: 'ISO27001', targetControlId: 'ISO27001-A.12.4', mappingStrength: 'strong', notes: 'Anomaly detection' },

  // MiCA <-> DORA
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art60-1', targetFramework: 'DORA', targetControlId: 'DORA-Art5-1', mappingStrength: 'strong', notes: 'ICT governance' },
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art63-1', targetFramework: 'DORA', targetControlId: 'DORA-Art6-1', mappingStrength: 'strong', notes: 'Risk management' },
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art67-1', targetFramework: 'DORA', targetControlId: 'DORA-Art17-1', mappingStrength: 'strong', notes: 'Incident reporting' },

  // MiCA <-> AML-KYC
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art68-1', targetFramework: 'AML-KYC', targetControlId: 'AML-CDD-1', mappingStrength: 'strong', notes: 'Customer due diligence' },
  { sourceFramework: 'MiCA', sourceControlId: 'MICA-Art69-1', targetFramework: 'AML-KYC', targetControlId: 'AML-TM-1', mappingStrength: 'strong', notes: 'Transaction monitoring' },

  // VASP <-> TravelRule
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-1', targetFramework: 'TravelRule', targetControlId: 'TR-ORIG-1', mappingStrength: 'strong', notes: 'Originator information' },
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-2', targetFramework: 'TravelRule', targetControlId: 'TR-BEN-1', mappingStrength: 'strong', notes: 'Beneficiary information' },

  // CryptoShred <-> GDPR
  { sourceFramework: 'CryptoShred', sourceControlId: 'CS-DEK-1', targetFramework: 'GDPR', targetControlId: 'GDPR-Art17-1', mappingStrength: 'strong', notes: 'Right to erasure' },
  { sourceFramework: 'CryptoShred', sourceControlId: 'CS-PROOF-1', targetFramework: 'GDPR', targetControlId: 'GDPR-Art5-2', mappingStrength: 'moderate', notes: 'Accountability' },
];
