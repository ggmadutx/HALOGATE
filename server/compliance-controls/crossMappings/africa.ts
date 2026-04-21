import type { CrossMapping } from "../crossMappings";

export const AFRICA_MAPPINGS: CrossMapping[] = [
  // GDPR <-> Nigeria NDPA
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art5-1f', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-002', mappingStrength: 'strong', notes: 'Lawful basis for processing' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art7-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-003', mappingStrength: 'strong', notes: 'Consent requirements' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art15-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-004', mappingStrength: 'strong', notes: 'Data subject access rights' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art35-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-005', mappingStrength: 'strong', notes: 'Data protection impact assessment' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art33-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-006', mappingStrength: 'strong', notes: 'Breach notification 72hrs' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art46-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-007', mappingStrength: 'strong', notes: 'Cross-border transfer safeguards' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art25-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-011', mappingStrength: 'strong', notes: 'Privacy by design' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art30-1', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-012', mappingStrength: 'strong', notes: 'Records of processing' },

  // GDPR <-> Kenya DPA
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art5-1f', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-002', mappingStrength: 'strong', notes: 'Processing principles' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art7-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-003', mappingStrength: 'strong', notes: 'Consent management' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art15-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-004', mappingStrength: 'strong', notes: 'Data subject rights' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art35-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-005', mappingStrength: 'strong', notes: 'DPIA requirements' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art33-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-006', mappingStrength: 'strong', notes: 'Breach notification 72hrs' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art46-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-007', mappingStrength: 'strong', notes: 'Cross-border transfers' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-1', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-012', mappingStrength: 'strong', notes: 'Security measures' },

  // GDPR <-> Ghana DPA
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art5-1f', targetFramework: 'GH-DPA', targetControlId: 'gh-dpa-002', mappingStrength: 'moderate', notes: 'Data protection principles' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art7-1', targetFramework: 'GH-DPA', targetControlId: 'gh-dpa-003', mappingStrength: 'moderate', notes: 'Consent and notification' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art15-1', targetFramework: 'GH-DPA', targetControlId: 'gh-dpa-004', mappingStrength: 'moderate', notes: 'Data subject access' },
  { sourceFramework: 'GDPR', sourceControlId: 'GDPR-Art32-1', targetFramework: 'GH-DPA', targetControlId: 'gh-dpa-005', mappingStrength: 'moderate', notes: 'Security safeguards' },

  // POPIA <-> NDPA (South Africa - Nigeria)
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-002', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-002', mappingStrength: 'strong', notes: 'Accountability and lawful processing' },
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-003', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-003', mappingStrength: 'strong', notes: 'Processing limitation and consent' },
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-008', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-006', mappingStrength: 'strong', notes: 'Security safeguards and breach' },
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-010', targetFramework: 'NG-NDPA', targetControlId: 'ndpa-007', mappingStrength: 'moderate', notes: 'Cross-border data transfers' },

  // POPIA <-> Kenya DPA
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-002', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-002', mappingStrength: 'strong', notes: 'Processing principles' },
  { sourceFramework: 'ZA-POPIA', sourceControlId: 'popia-008', targetFramework: 'KE-DPA', targetControlId: 'ke-dpa-012', mappingStrength: 'strong', notes: 'Security measures' },

  // VASP <-> Nigeria SEC VASP
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-1', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-001', mappingStrength: 'strong', notes: 'VASP registration/licensing' },
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-2', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-004', mappingStrength: 'strong', notes: 'AML/CFT program' },
  { sourceFramework: 'TravelRule', sourceControlId: 'TR-ORIG-1', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-005', mappingStrength: 'strong', notes: 'Travel rule compliance' },
  { sourceFramework: 'AML-KYC', sourceControlId: 'AML-CDD-1', targetFramework: 'NG-SEC-VASP', targetControlId: 'ng-vasp-004', mappingStrength: 'strong', notes: 'Customer due diligence' },

  // VASP <-> Kenya VASP
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-1', targetFramework: 'KE-VASP', targetControlId: 'ke-vasp-001', mappingStrength: 'strong', notes: 'Dual regulator registration' },
  { sourceFramework: 'AML-KYC', sourceControlId: 'AML-CDD-1', targetFramework: 'KE-VASP', targetControlId: 'ke-vasp-005', mappingStrength: 'strong', notes: 'KYC verification' },

  // VASP <-> South Africa FSCA
  { sourceFramework: 'VASP', sourceControlId: 'VASP-REG-1', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-001', mappingStrength: 'strong', notes: 'FSP licensing' },
  { sourceFramework: 'TravelRule', sourceControlId: 'TR-ORIG-1', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-002', mappingStrength: 'strong', notes: 'FATF travel rule ZAR 25K' },
  { sourceFramework: 'AML-KYC', sourceControlId: 'AML-CDD-1', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-005', mappingStrength: 'strong', notes: 'FICA compliance' },

  // Nigeria SEC VASP <-> South Africa FSCA (peer VASP frameworks)
  { sourceFramework: 'NG-SEC-VASP', sourceControlId: 'ng-vasp-005', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-002', mappingStrength: 'strong', notes: 'Travel rule (both FATF aligned)' },
  { sourceFramework: 'NG-SEC-VASP', sourceControlId: 'ng-vasp-004', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-003', mappingStrength: 'strong', notes: 'AML/CFT programs' },
  { sourceFramework: 'NG-SEC-VASP', sourceControlId: 'ng-vasp-008', targetFramework: 'ZA-FSCA', targetControlId: 'za-fsca-001', mappingStrength: 'moderate', notes: 'Asset segregation and licensing' },

  // EU AI Act <-> AU Continental AI Strategy
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art6-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-001', mappingStrength: 'moderate', notes: 'Ethical AI principles' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art9-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-003', mappingStrength: 'strong', notes: 'AI impact assessment' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art10-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-002', mappingStrength: 'strong', notes: 'Data quality and bias' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art13-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-005', mappingStrength: 'strong', notes: 'Transparency and explainability' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art51-1', targetFramework: 'AU-AI-Strategy', targetControlId: 'au-ai-007', mappingStrength: 'moderate', notes: 'AI system registration' },

  // EU AI Act <-> Nigeria AI Commission
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art6-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-001', mappingStrength: 'strong', notes: 'Risk-based classification' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art9-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-002', mappingStrength: 'strong', notes: 'Impact assessment' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art51-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-003', mappingStrength: 'strong', notes: 'High-risk system registration' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art13-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-006', mappingStrength: 'strong', notes: 'Transparency obligations' },
  { sourceFramework: 'EU_AI_Act', sourceControlId: 'EU-AI-Art10-1', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-007', mappingStrength: 'strong', notes: 'Data quality standards' },

  // AU AI Strategy <-> Nigeria AI Commission (pan-African AI governance)
  { sourceFramework: 'AU-AI-Strategy', sourceControlId: 'au-ai-001', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-008', mappingStrength: 'strong', notes: 'AI governance framework' },
  { sourceFramework: 'AU-AI-Strategy', sourceControlId: 'au-ai-002', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-007', mappingStrength: 'strong', notes: 'Bias audit and data quality' },
  { sourceFramework: 'AU-AI-Strategy', sourceControlId: 'au-ai-003', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-002', mappingStrength: 'strong', notes: 'Impact assessments' },
  { sourceFramework: 'AU-AI-Strategy', sourceControlId: 'au-ai-007', targetFramework: 'NG-AI-Commission', targetControlId: 'ng-ai-003', mappingStrength: 'strong', notes: 'AI system registration' },
];
