export type PrivacyControlDomain =
  | "governance"
  | "technical_privacy"
  | "individual_rights"
  | "security_incident"
  | "data_minimization"
  | "code_security"
  | "key_management"
  | "access_control"
  | "logging"
  | "vendor_risk";

export type ControlFrequency =
  | "per_request"
  | "continuous"
  | "daily"
  | "weekly"
  | "monthly"
  | "annually";

export interface PrivacyControl {
  controlId: string;
  domain: PrivacyControlDomain;
  title: string;
  description: string;
  frameworkMapping: string;
  evidenceRequired: string[];
  frequency: ControlFrequency;
  status: "not_implemented";
}

export const COMPREHENSIVE_PRIVACY_CONTROLS: PrivacyControl[] = [
  // ============================================================================
  // GOVERNANCE CONTROLS (12 controls)
  // ============================================================================
  {
    controlId: "GOV-01",
    domain: "governance",
    title: "Data Protection Officer Appointment",
    description:
      "Appoint a qualified Data Protection Officer (DPO) with appropriate expertise in data protection law and practices. The DPO must have direct reporting access to the highest management level and operate independently without conflicts of interest.",
    frameworkMapping: "NIST GV.PO-P1 | ISO 27701 A.7.2.1 | SOC 2 CC1.1 | GDPR Art. 37-39",
    evidenceRequired: [
      "DPO appointment letter with defined responsibilities",
      "DPO qualification certificates and training records",
      "Organizational chart showing DPO reporting line",
      "DPO independence attestation",
      "Contact details published for data subjects",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "GOV-02",
    domain: "governance",
    title: "Privacy Strategy and Policy Framework",
    description:
      "Establish and maintain a comprehensive privacy strategy aligned with business objectives. Document privacy policies covering all aspects of personal data processing, including blockchain-specific considerations for on-chain and off-chain data handling.",
    frameworkMapping: "NIST GV.PO-P2 | ISO 27701 5.2.1 | SOC 2 P1.1 | B4-GOV-01",
    evidenceRequired: [
      "Board-approved privacy strategy document",
      "Privacy policy suite (internal and external)",
      "Annual privacy strategy review minutes",
      "Privacy objectives and key results (OKRs)",
      "Blockchain data handling addendum",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "GOV-03",
    domain: "governance",
    title: "Data Protection Impact Assessment Program",
    description:
      "Implement a systematic DPIA process for high-risk processing activities. Conduct assessments before initiating new processing operations involving systematic monitoring, large-scale processing, or innovative technologies including blockchain and DeFi applications.",
    frameworkMapping: "NIST ID.RA-P1 | ISO 27701 A.7.2.5 | SOC 2 P3.2 | GDPR Art. 35",
    evidenceRequired: [
      "DPIA methodology and templates",
      "Completed DPIA register with risk ratings",
      "DPO sign-off on high-risk assessments",
      "Mitigation action plans and tracking",
      "Supervisory authority consultation records (where required)",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "GOV-04",
    domain: "governance",
    title: "Records of Processing Activities (RoPA)",
    description:
      "Maintain comprehensive and up-to-date Records of Processing Activities documenting all personal data processing operations, including purposes, categories of data subjects, recipients, transfers, and retention periods.",
    frameworkMapping: "NIST ID.IM-P1 | ISO 27701 A.7.2.8 | SOC 2 P1.2 | GDPR Art. 30",
    evidenceRequired: [
      "Complete RoPA register with all processing activities",
      "Quarterly RoPA review and update logs",
      "Data flow diagrams for each processing activity",
      "Legal basis documentation for each activity",
      "Cross-border transfer impact assessments",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "GOV-05",
    domain: "governance",
    title: "Privacy Training and Awareness Program",
    description:
      "Implement role-based privacy training for all employees, contractors, and relevant third parties. Training must cover data protection principles, organizational policies, blockchain privacy considerations, and incident reporting procedures.",
    frameworkMapping: "NIST GV.AT-P1 | ISO 27701 A.7.2.2 | SOC 2 CC1.4 | B4-GOV-03",
    evidenceRequired: [
      "Training curriculum and materials",
      "Training completion records with scores",
      "Annual training effectiveness assessments",
      "Role-specific training matrices",
      "Blockchain privacy module completion certificates",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "GOV-06",
    domain: "governance",
    title: "Board and Executive Privacy Reporting",
    description:
      "Provide regular privacy program status reports to the board of directors or executive leadership. Reports must include key privacy metrics, incident summaries, regulatory developments, and risk assessments.",
    frameworkMapping: "NIST GV.MT-P1 | ISO 27701 5.3.1 | SOC 2 CC2.1 | B4-GOV-04",
    evidenceRequired: [
      "Quarterly board privacy reports",
      "Executive dashboard with KPIs",
      "Board meeting minutes with privacy agenda items",
      "Risk register updates presented to leadership",
      "Budget allocation and resource reports",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "GOV-07",
    domain: "governance",
    title: "Privacy Program Metrics and KPIs",
    description:
      "Define, collect, and monitor key privacy performance indicators to measure program effectiveness. Metrics must cover DSAR response times, training completion, incident trends, and audit findings.",
    frameworkMapping: "NIST GV.MT-P2 | ISO 27701 9.1 | SOC 2 CC4.2 | B4-GOV-05",
    evidenceRequired: [
      "Privacy KPI dashboard with historical trends",
      "Monthly metrics collection procedures",
      "Benchmark comparisons against industry standards",
      "Corrective action tracking for underperforming areas",
      "Automated metrics collection system documentation",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "GOV-08",
    domain: "governance",
    title: "Privacy Risk Management Framework",
    description:
      "Establish a privacy-specific risk management framework integrated with enterprise risk management. Identify, assess, and treat privacy risks including those unique to blockchain environments such as immutability and pseudonymity limitations.",
    frameworkMapping: "NIST ID.RA-P2 | ISO 27701 6.1.2 | SOC 2 CC3.1 | B4-GOV-06",
    evidenceRequired: [
      "Privacy risk register with scoring methodology",
      "Risk appetite statement for privacy",
      "Quarterly risk assessment reports",
      "Risk treatment plans with owners and deadlines",
      "Blockchain-specific risk assessment addendum",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "GOV-09",
    domain: "governance",
    title: "Regulatory Compliance Monitoring",
    description:
      "Continuously monitor regulatory landscape for new and changing privacy requirements across all applicable jurisdictions. Maintain compliance mapping against GDPR, CCPA/CPRA, LGPD, PIPL, and emerging blockchain regulations.",
    frameworkMapping: "NIST GV.PO-P3 | ISO 27701 A.7.2.3 | SOC 2 CC2.2 | B4-GOV-07",
    evidenceRequired: [
      "Regulatory horizon scanning reports",
      "Compliance gap analysis for new regulations",
      "Jurisdiction-specific compliance matrices",
      "Regulatory authority correspondence records",
      "Impact assessments for regulatory changes",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "GOV-10",
    domain: "governance",
    title: "Privacy-by-Design Governance",
    description:
      "Embed privacy-by-design principles into project management and system development lifecycle. Require privacy impact screening for all new initiatives and changes to existing systems processing personal data.",
    frameworkMapping: "NIST CT.PO-P1 | ISO 27701 A.7.4.1 | SOC 2 P4.1 | GDPR Art. 25",
    evidenceRequired: [
      "Privacy-by-design checklist integrated into SDLC",
      "Project privacy screening records",
      "Architecture review board privacy sign-offs",
      "Privacy requirements in system specifications",
      "Smart contract privacy review templates",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "GOV-11",
    domain: "governance",
    title: "Privacy Program Budget and Resources",
    description:
      "Allocate adequate budget and human resources for privacy program implementation and maintenance. Ensure sufficient staffing for DPO office, privacy engineering, and compliance monitoring functions.",
    frameworkMapping: "NIST GV.PO-P4 | ISO 27701 5.1 | SOC 2 CC1.2 | B4-GOV-08",
    evidenceRequired: [
      "Annual privacy program budget allocation",
      "Privacy team organizational structure",
      "Resource utilization reports",
      "Technology investment justifications",
      "External consultant and legal counsel retainers",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "GOV-12",
    domain: "governance",
    title: "Privacy Audit and Assurance Program",
    description:
      "Conduct regular internal and external audits of privacy controls and practices. Maintain an audit program covering all privacy domains with findings tracked to resolution.",
    frameworkMapping: "NIST GV.MT-P3 | ISO 27701 9.2 | SOC 2 CC4.1 | B4-GOV-09",
    evidenceRequired: [
      "Annual audit plan covering privacy controls",
      "Internal audit reports with findings",
      "External audit reports (SOC 2, ISO 27701)",
      "Corrective action plans with closure evidence",
      "Management response to audit findings",
    ],
    frequency: "annually",
    status: "not_implemented",
  },

  // ============================================================================
  // TECHNICAL PRIVACY CONTROLS (12 controls)
  // ============================================================================
  {
    controlId: "TECH-01",
    domain: "technical_privacy",
    title: "Data Encryption at Rest",
    description:
      "Implement AES-256 or equivalent encryption for all personal data stored at rest, including databases, file systems, backups, and archives. Encryption keys must be managed separately from encrypted data.",
    frameworkMapping: "NIST PR.DS-P1 | ISO 27701 A.8.2.3 | SOC 2 CC6.1 | B4-TECH-01",
    evidenceRequired: [
      "Encryption standards and key length documentation",
      "System configuration showing encryption enabled",
      "Key management system architecture",
      "Encryption coverage audit reports",
      "Backup encryption verification logs",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "TECH-02",
    domain: "technical_privacy",
    title: "Data Encryption in Transit",
    description:
      "Enforce TLS 1.2 or higher for all data transmissions containing personal data. Implement certificate pinning for mobile applications and mutual TLS for API communications with high-sensitivity systems.",
    frameworkMapping: "NIST PR.DS-P2 | ISO 27701 A.8.2.4 | SOC 2 CC6.7 | B4-TECH-02",
    evidenceRequired: [
      "TLS configuration standards document",
      "SSL/TLS scan reports showing compliance",
      "Certificate management procedures",
      "API security gateway configuration",
      "HSTS and certificate pinning implementation evidence",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "TECH-03",
    domain: "technical_privacy",
    title: "Pseudonymization Implementation",
    description:
      "Implement pseudonymization techniques to replace identifying attributes with pseudonyms. Maintain secure separation between pseudonymized data and re-identification keys, with strict access controls on linkage tables.",
    frameworkMapping: "NIST CT.DP-P1 | ISO 27701 A.7.4.5 | SOC 2 P5.1 | GDPR Art. 4(5)",
    evidenceRequired: [
      "Pseudonymization algorithm documentation",
      "Linkage table access control logs",
      "Separation of duties for re-identification",
      "Pseudonymization coverage assessment",
      "Wallet-to-identity mapping protection evidence",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "TECH-04",
    domain: "technical_privacy",
    title: "Data Anonymization Techniques",
    description:
      "Apply k-anonymity, l-diversity, or differential privacy techniques for data used in analytics, reporting, or shared externally. Validate anonymization effectiveness against re-identification attacks.",
    frameworkMapping: "NIST CT.DP-P2 | ISO 27701 A.7.4.6 | SOC 2 P5.2 | B4-TECH-03",
    evidenceRequired: [
      "Anonymization methodology documentation",
      "Re-identification risk assessments",
      "Anonymization validation test results",
      "Expert review of anonymization techniques",
      "Blockchain transaction anonymization procedures",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "TECH-05",
    domain: "technical_privacy",
    title: "Privacy-Enhancing Technologies (PETs)",
    description:
      "Evaluate and implement privacy-enhancing technologies appropriate to processing activities. Consider zero-knowledge proofs, secure multi-party computation, homomorphic encryption, and trusted execution environments.",
    frameworkMapping: "NIST CT.DP-P3 | ISO 27701 A.8.4.1 | SOC 2 P5.3 | B4-TECH-04",
    evidenceRequired: [
      "PET evaluation and selection documentation",
      "Implementation architecture diagrams",
      "Performance and security testing results",
      "ZKP implementation for KYC verification",
      "Vendor due diligence for PET providers",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "TECH-06",
    domain: "technical_privacy",
    title: "Tokenization for Sensitive Data",
    description:
      "Implement tokenization to replace sensitive data elements with non-sensitive tokens. Token vaults must be protected with HSM-backed encryption and strict access controls.",
    frameworkMapping: "NIST CT.DP-P4 | ISO 27701 A.8.2.5 | SOC 2 CC6.1 | B4-TECH-05",
    evidenceRequired: [
      "Tokenization system architecture",
      "Token vault access control configuration",
      "HSM deployment and key ceremony records",
      "Tokenization coverage by data category",
      "Detokenization audit logs",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "TECH-07",
    domain: "technical_privacy",
    title: "Data Masking and Redaction",
    description:
      "Implement dynamic data masking for non-production environments and display redaction for sensitive fields based on user roles. Ensure PII is not exposed in logs, error messages, or debug outputs.",
    frameworkMapping: "NIST CT.DP-P5 | ISO 27701 A.7.4.4 | SOC 2 P4.2 | B4-TECH-06",
    evidenceRequired: [
      "Data masking rules and configuration",
      "Non-production environment masking verification",
      "Role-based display masking matrix",
      "Log sanitization configuration",
      "PII-free logging validation reports",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "TECH-08",
    domain: "technical_privacy",
    title: "Secure Data Processing Environments",
    description:
      "Implement isolated processing environments for high-sensitivity personal data operations. Use containerization, network segmentation, and enclaves to limit data exposure during processing.",
    frameworkMapping: "NIST PR.AC-P5 | ISO 27701 A.8.3.1 | SOC 2 CC6.6 | B4-TECH-07",
    evidenceRequired: [
      "Secure enclave architecture documentation",
      "Network segmentation diagrams",
      "Container security scanning reports",
      "Data processing environment hardening guides",
      "Penetration testing of isolation controls",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "TECH-09",
    domain: "technical_privacy",
    title: "On-Chain PII Prevention",
    description:
      "Implement technical controls to prevent personal data from being written to public blockchain ledgers. Use off-chain storage with on-chain references, hash-only commitments, and pre-submission validation.",
    frameworkMapping: "NIST CT.DP-P6 | ISO 27701 A.8.4.2 | SOC 2 P4.3 | B4-BC-01",
    evidenceRequired: [
      "Smart contract PII detection mechanisms",
      "Pre-transaction validation procedures",
      "On-chain data audit results",
      "Off-chain storage integration architecture",
      "Developer guidelines for blockchain data handling",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "TECH-10",
    domain: "technical_privacy",
    title: "Wallet Linkage Protection",
    description:
      "Implement controls to prevent unauthorized correlation of wallet addresses with personal identities. Use mixing services, stealth addresses, or protocol-level privacy features where appropriate and legally permitted.",
    frameworkMapping: "NIST CT.DP-P7 | ISO 27701 A.7.4.7 | SOC 2 P5.4 | B4-BC-02",
    evidenceRequired: [
      "Wallet-identity linkage risk assessment",
      "Privacy-preserving wallet architecture",
      "Access controls on linkage databases",
      "Blockchain analytics defense measures",
      "User wallet privacy guidance documentation",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "TECH-11",
    domain: "technical_privacy",
    title: "Automated PII Discovery and Classification",
    description:
      "Deploy automated tools to continuously discover and classify personal data across structured and unstructured data stores. Maintain an accurate inventory of all PII locations and sensitivity levels.",
    frameworkMapping: "NIST ID.AM-P1 | ISO 27701 A.7.2.8 | SOC 2 P2.1 | B4-TECH-08",
    evidenceRequired: [
      "Data discovery tool deployment evidence",
      "Classification taxonomy documentation",
      "Discovery scan results and reports",
      "False positive/negative analysis",
      "Remediation tracking for unclassified PII",
    ],
    frequency: "weekly",
    status: "not_implemented",
  },
  {
    controlId: "TECH-12",
    domain: "technical_privacy",
    title: "Privacy API and SDK Controls",
    description:
      "Implement privacy-preserving APIs and SDKs with built-in consent checking, data minimization, and field-level access controls. Enforce API-level privacy policies through gateway enforcement.",
    frameworkMapping: "NIST CT.PO-P2 | ISO 27701 A.8.4.3 | SOC 2 P4.4 | B4-TECH-09",
    evidenceRequired: [
      "Privacy API design specifications",
      "Consent verification in API calls evidence",
      "API gateway privacy policy configuration",
      "SDK privacy feature documentation",
      "API privacy testing results",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },

  // ============================================================================
  // INDIVIDUAL RIGHTS CONTROLS (10 controls)
  // ============================================================================
  {
    controlId: "RIGHTS-01",
    domain: "individual_rights",
    title: "Right of Access (DSAR) Process",
    description:
      "Implement a documented process to respond to data subject access requests within statutory timeframes (30 days GDPR, 45 days CCPA). Include identity verification, data collection, review, and secure delivery procedures.",
    frameworkMapping: "NIST CT.DM-P1 | ISO 27701 A.7.3.2 | SOC 2 P6.1 | GDPR Art. 15",
    evidenceRequired: [
      "DSAR process workflow documentation",
      "Identity verification procedures",
      "Response letter templates",
      "SLA tracking and compliance reports",
      "Secure delivery mechanism documentation",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-02",
    domain: "individual_rights",
    title: "Right to Erasure Implementation",
    description:
      "Establish processes to honor erasure requests across all systems, including backups and archives, within legal timeframes. Document exceptions for legal holds and mandatory retention requirements.",
    frameworkMapping: "NIST CT.DM-P2 | ISO 27701 A.7.3.6 | SOC 2 P6.2 | GDPR Art. 17",
    evidenceRequired: [
      "Erasure request handling procedures",
      "System-by-system deletion verification",
      "Backup and archive erasure procedures",
      "Exception documentation for legal holds",
      "Blockchain data erasure alternatives (crypto-shredding)",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-03",
    domain: "individual_rights",
    title: "Data Portability Fulfillment",
    description:
      "Provide personal data in structured, commonly used, machine-readable formats upon request. Support direct transmission to other controllers where technically feasible.",
    frameworkMapping: "NIST CT.DM-P3 | ISO 27701 A.7.3.7 | SOC 2 P6.3 | GDPR Art. 20",
    evidenceRequired: [
      "Portability export format specifications (JSON, CSV)",
      "Data compilation procedures",
      "Secure transfer mechanisms",
      "Controller-to-controller transfer protocols",
      "Export validation and completeness checks",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-04",
    domain: "individual_rights",
    title: "Right to Rectification Process",
    description:
      "Implement procedures to correct inaccurate personal data and complete incomplete data upon data subject request. Propagate corrections to third parties who received the data.",
    frameworkMapping: "NIST CT.DM-P4 | ISO 27701 A.7.3.4 | SOC 2 P6.4 | GDPR Art. 16",
    evidenceRequired: [
      "Rectification request handling procedures",
      "Data accuracy verification process",
      "Third-party notification procedures",
      "Audit trail of data corrections",
      "Blockchain correction limitations disclosure",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-05",
    domain: "individual_rights",
    title: "Right to Object Handling",
    description:
      "Provide mechanisms for data subjects to object to processing based on legitimate interests, direct marketing, or scientific/historical research. Cease processing upon valid objection unless compelling grounds exist.",
    frameworkMapping: "NIST CT.DM-P5 | ISO 27701 A.7.3.5 | SOC 2 P6.5 | GDPR Art. 21",
    evidenceRequired: [
      "Objection request handling procedures",
      "Legitimate interest balancing test templates",
      "Marketing preference management system",
      "Processing cessation verification",
      "Compelling grounds documentation",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-06",
    domain: "individual_rights",
    title: "Automated Decision-Making Safeguards",
    description:
      "Provide meaningful information about automated decision-making logic and ensure human intervention is available upon request. Implement safeguards to prevent discriminatory outcomes.",
    frameworkMapping: "NIST CT.DM-P6 | ISO 27701 A.7.3.8 | SOC 2 P6.6 | GDPR Art. 22",
    evidenceRequired: [
      "Automated decision inventory",
      "Algorithm explainability documentation",
      "Human review escalation procedures",
      "Bias testing and fairness assessments",
      "Smart contract automated decision disclosures",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-07",
    domain: "individual_rights",
    title: "Consent Management Platform",
    description:
      "Implement a centralized consent management system supporting granular consent capture, storage, withdrawal, and renewal. Maintain consent receipts with timestamps and version tracking.",
    frameworkMapping: "NIST CT.PO-P3 | ISO 27701 A.7.2.4 | SOC 2 P2.2 | GDPR Art. 7",
    evidenceRequired: [
      "Consent management platform documentation",
      "Consent capture UI/UX flows",
      "Consent receipt format and storage",
      "Withdrawal mechanism implementation",
      "Consent version history and audit trail",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-08",
    domain: "individual_rights",
    title: "Privacy Notice and Transparency",
    description:
      "Maintain clear, accessible privacy notices covering all required disclosures. Provide layered notices with summary and detailed versions, including blockchain-specific transparency about on-chain data.",
    frameworkMapping: "NIST CM.AW-P1 | ISO 27701 A.7.3.1 | SOC 2 P1.1 | GDPR Art. 13-14",
    evidenceRequired: [
      "Privacy policy covering all processing activities",
      "Just-in-time notices for specific collections",
      "Cookie banner and preference center",
      "Blockchain data disclosure notice",
      "Privacy notice version control and update logs",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-09",
    domain: "individual_rights",
    title: "Right to Restriction of Processing",
    description:
      "Implement capability to restrict processing upon data subject request while accuracy is contested, processing is unlawful, or data is needed for legal claims. Mark restricted data to prevent further processing.",
    frameworkMapping: "NIST CT.DM-P7 | ISO 27701 A.7.3.3 | SOC 2 P6.7 | GDPR Art. 18",
    evidenceRequired: [
      "Restriction request handling procedures",
      "System capability to flag restricted records",
      "Processing block implementation evidence",
      "Restriction lifting procedures",
      "Third-party notification of restrictions",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "RIGHTS-10",
    domain: "individual_rights",
    title: "Children's Privacy Protections",
    description:
      "Implement enhanced protections for children's personal data including age verification, parental consent mechanisms, and age-appropriate privacy notices where applicable.",
    frameworkMapping: "NIST CT.PO-P4 | ISO 27701 A.7.2.6 | SOC 2 P3.1 | GDPR Art. 8 | COPPA",
    evidenceRequired: [
      "Age verification mechanisms",
      "Parental consent collection procedures",
      "Child-friendly privacy notices",
      "Enhanced data protection for minors",
      "Prohibition of profiling children",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },

  // ============================================================================
  // SECURITY INCIDENT CONTROLS (8 controls)
  // ============================================================================
  {
    controlId: "INC-01",
    domain: "security_incident",
    title: "Privacy Incident Detection",
    description:
      "Implement monitoring and detection capabilities to identify potential privacy incidents including unauthorized access, data exfiltration, and improper disclosure. Include blockchain transaction monitoring for suspicious patterns.",
    frameworkMapping: "NIST DE.AE-P1 | ISO 27701 A.6.1.5 | SOC 2 CC7.2 | B4-INC-01",
    evidenceRequired: [
      "Privacy incident detection rules and alerts",
      "SIEM integration for privacy events",
      "Data loss prevention (DLP) deployment",
      "Blockchain monitoring tools configuration",
      "Detection effectiveness metrics",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "INC-02",
    domain: "security_incident",
    title: "Breach Assessment Procedures",
    description:
      "Establish documented procedures to assess the nature, scope, and impact of data breaches within 24 hours of detection. Determine notification requirements based on risk to individuals.",
    frameworkMapping: "NIST RS.AN-P1 | ISO 27701 A.6.1.6 | SOC 2 CC7.4 | GDPR Art. 33",
    evidenceRequired: [
      "Breach assessment checklist and criteria",
      "Risk-to-individuals scoring methodology",
      "Assessment completion within 24 hours evidence",
      "Documentation templates for breach analysis",
      "Escalation matrix for breach severity levels",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "INC-03",
    domain: "security_incident",
    title: "Regulatory Breach Notification",
    description:
      "Notify relevant supervisory authorities of reportable breaches within 72 hours of becoming aware. Maintain pre-approved notification templates and authority contact information.",
    frameworkMapping: "NIST RS.CO-P1 | ISO 27701 A.6.1.7 | SOC 2 CC7.5 | GDPR Art. 33",
    evidenceRequired: [
      "Regulatory notification procedures",
      "Authority contact registry by jurisdiction",
      "Notification templates approved by legal",
      "72-hour timeline tracking evidence",
      "Notification submission confirmations",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "INC-04",
    domain: "security_incident",
    title: "Data Subject Breach Notification",
    description:
      "Notify affected individuals without undue delay when breaches are likely to result in high risk to their rights and freedoms. Provide clear information about the breach and recommended protective actions.",
    frameworkMapping: "NIST RS.CO-P2 | ISO 27701 A.6.1.8 | SOC 2 CC7.5 | GDPR Art. 34",
    evidenceRequired: [
      "Individual notification criteria and procedures",
      "Notification letter templates",
      "Communication channel documentation",
      "Notification tracking and delivery confirmation",
      "Support resources offered to affected individuals",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "INC-05",
    domain: "security_incident",
    title: "Incident Response Plan",
    description:
      "Maintain a documented privacy incident response plan with defined roles, responsibilities, and procedures. Conduct annual tabletop exercises to test plan effectiveness.",
    frameworkMapping: "NIST RS.RP-P1 | ISO 27701 A.6.1.3 | SOC 2 CC7.1 | B4-INC-02",
    evidenceRequired: [
      "Privacy incident response plan document",
      "Response team roster and contact tree",
      "Tabletop exercise scenarios and results",
      "Lessons learned documentation",
      "Plan update history and version control",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "INC-06",
    domain: "security_incident",
    title: "Incident Containment Procedures",
    description:
      "Define and implement rapid containment procedures to limit the scope and impact of privacy incidents. Include isolation of affected systems, credential rotation, and access revocation.",
    frameworkMapping: "NIST RS.MI-P1 | ISO 27701 A.6.1.4 | SOC 2 CC7.3 | B4-INC-03",
    evidenceRequired: [
      "Containment playbooks by incident type",
      "System isolation procedures",
      "Emergency access revocation capabilities",
      "Containment action logs",
      "Blockchain key revocation procedures",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "INC-07",
    domain: "security_incident",
    title: "Post-Incident Recovery",
    description:
      "Implement recovery procedures to restore normal operations following privacy incidents. Include system restoration, data recovery, and control remediation activities.",
    frameworkMapping: "NIST RC.RP-P1 | ISO 27701 A.6.1.9 | SOC 2 CC7.5 | B4-INC-04",
    evidenceRequired: [
      "Recovery procedures documentation",
      "System restoration checklists",
      "Control remediation verification",
      "Recovery time objective (RTO) tracking",
      "Post-recovery security validation",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "INC-08",
    domain: "security_incident",
    title: "Incident Documentation and Reporting",
    description:
      "Maintain comprehensive documentation of all privacy incidents including timeline, actions taken, and outcomes. Generate post-incident reports for management review and regulatory purposes.",
    frameworkMapping: "NIST RC.IM-P1 | ISO 27701 A.6.1.10 | SOC 2 CC7.5 | B4-INC-05",
    evidenceRequired: [
      "Incident register with all recorded incidents",
      "Individual incident case files",
      "Post-incident review reports",
      "Management review meeting minutes",
      "Regulatory submission copies",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },

  // ============================================================================
  // DATA MINIMIZATION CONTROLS (8 controls)
  // ============================================================================
  {
    controlId: "MIN-01",
    domain: "data_minimization",
    title: "Collection Limitation",
    description:
      "Limit personal data collection to that which is directly relevant and necessary for specified purposes. Implement data collection forms and APIs that only request required fields.",
    frameworkMapping: "NIST CT.DP-P8 | ISO 27701 A.7.4.2 | SOC 2 P3.1 | GDPR Art. 5(1)(c)",
    evidenceRequired: [
      "Data collection necessity assessments",
      "Form and API field justification reviews",
      "Collection minimization guidelines",
      "Excessive collection remediation evidence",
      "Smart contract input validation rules",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "MIN-02",
    domain: "data_minimization",
    title: "Purpose Limitation Enforcement",
    description:
      "Ensure personal data is only processed for the purposes for which it was collected. Implement technical and organizational controls to prevent purpose creep and secondary use without consent.",
    frameworkMapping: "NIST CT.DP-P9 | ISO 27701 A.7.4.3 | SOC 2 P3.2 | GDPR Art. 5(1)(b)",
    evidenceRequired: [
      "Purpose limitation policy and procedures",
      "Processing purpose register linked to RoPA",
      "Secondary use approval workflow",
      "Technical controls limiting cross-purpose access",
      "Annual purpose alignment audits",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "MIN-03",
    domain: "data_minimization",
    title: "Retention Schedule Implementation",
    description:
      "Define and enforce retention periods for all categories of personal data based on legal requirements and business necessity. Implement automated retention enforcement where possible.",
    frameworkMapping: "NIST CT.DP-P10 | ISO 27701 A.7.4.4 | SOC 2 P4.2 | GDPR Art. 5(1)(e)",
    evidenceRequired: [
      "Data retention schedule by data category",
      "Legal basis for retention periods",
      "Automated retention enforcement configuration",
      "Retention exception approval process",
      "Blockchain data retention considerations",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "MIN-04",
    domain: "data_minimization",
    title: "Secure Data Disposal",
    description:
      "Implement secure disposal procedures for personal data that has exceeded its retention period. Use cryptographic erasure, secure overwriting, or physical destruction as appropriate.",
    frameworkMapping: "NIST CT.DP-P11 | ISO 27701 A.7.4.8 | SOC 2 P4.3 | B4-MIN-01",
    evidenceRequired: [
      "Disposal procedures by media type",
      "Certificates of destruction",
      "Disposal verification audits",
      "Third-party destruction vendor agreements",
      "Crypto-shredding implementation evidence",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "MIN-05",
    domain: "data_minimization",
    title: "Data Quality Management",
    description:
      "Maintain accurate and up-to-date personal data through regular data quality assessments, validation rules, and data subject update mechanisms.",
    frameworkMapping: "NIST CT.DP-P12 | ISO 27701 A.7.4.9 | SOC 2 P5.1 | GDPR Art. 5(1)(d)",
    evidenceRequired: [
      "Data quality policy and standards",
      "Validation rules documentation",
      "Data quality assessment reports",
      "Error correction procedures",
      "Data subject self-service update portal",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "MIN-06",
    domain: "data_minimization",
    title: "Storage Limitation",
    description:
      "Ensure personal data is stored only in authorized locations with appropriate security controls. Prevent unauthorized copies and shadow databases containing personal data.",
    frameworkMapping: "NIST CT.DP-P13 | ISO 27701 A.8.2.2 | SOC 2 P4.1 | B4-MIN-02",
    evidenceRequired: [
      "Authorized storage location register",
      "Shadow IT detection and remediation",
      "Cloud storage governance policies",
      "Data sprawl assessments",
      "Off-chain storage authorization records",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "MIN-07",
    domain: "data_minimization",
    title: "Test Data Management",
    description:
      "Ensure production personal data is not used in development, testing, or training environments without anonymization or synthetic data generation. Maintain separate non-production data policies.",
    frameworkMapping: "NIST CT.DP-P14 | ISO 27701 A.8.2.6 | SOC 2 CC8.1 | B4-MIN-03",
    evidenceRequired: [
      "Test data management policy",
      "Data masking/anonymization for non-prod",
      "Synthetic data generation procedures",
      "Non-production environment audits",
      "Production data prohibition enforcement",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "MIN-08",
    domain: "data_minimization",
    title: "Archive and Backup Minimization",
    description:
      "Apply retention policies to archived and backup data. Implement backup rotation and ensure deleted data is removed from backups within reasonable timeframes.",
    frameworkMapping: "NIST CT.DP-P15 | ISO 27701 A.8.2.7 | SOC 2 P4.2 | B4-MIN-04",
    evidenceRequired: [
      "Backup retention policy aligned with data retention",
      "Backup rotation schedules",
      "Archive purging procedures",
      "Backup restoration testing with privacy validation",
      "Immutable backup privacy considerations",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },

  // ============================================================================
  // KEY MANAGEMENT CONTROLS (8 controls)
  // ============================================================================
  {
    controlId: "KEY-01",
    domain: "key_management",
    title: "Crypto-Shredding Implementation",
    description:
      "Implement crypto-shredding capability to render personal data permanently inaccessible by destroying encryption keys. This serves as the primary erasure mechanism for immutable storage and blockchain data.",
    frameworkMapping: "NIST PR.IP-P6 | ISO 27701 A.8.2.8 | SOC 2 CC6.1 | B4-KEY-01",
    evidenceRequired: [
      "Crypto-shredding architecture documentation",
      "Key-to-data mapping procedures",
      "Key destruction ceremonies and attestations",
      "Destruction verification procedures",
      "Blockchain-specific crypto-shredding implementation",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "KEY-02",
    domain: "key_management",
    title: "Hardware Security Module (HSM) Deployment",
    description:
      "Deploy FIPS 140-2 Level 3 or higher certified HSMs for storage and management of encryption keys protecting personal data. Ensure proper HSM clustering for availability.",
    frameworkMapping: "NIST PR.DS-P3 | ISO 27701 A.8.2.9 | SOC 2 CC6.1 | B4-KEY-02",
    evidenceRequired: [
      "HSM deployment architecture",
      "FIPS 140-2 Level 3 certification documentation",
      "HSM configuration and hardening guides",
      "Cluster and failover configuration",
      "HSM access control lists",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "KEY-03",
    domain: "key_management",
    title: "Encryption Key Rotation",
    description:
      "Implement regular rotation of encryption keys according to defined schedules. Ensure seamless key rotation without data unavailability and maintain access to data encrypted with previous keys during transition.",
    frameworkMapping: "NIST PR.DS-P4 | ISO 27701 A.8.2.10 | SOC 2 CC6.1 | B4-KEY-03",
    evidenceRequired: [
      "Key rotation policy with schedules",
      "Automated key rotation implementation",
      "Key version management procedures",
      "Rotation completion verification",
      "Backward compatibility maintenance",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "KEY-04",
    domain: "key_management",
    title: "Key Lifecycle Management",
    description:
      "Manage the complete lifecycle of cryptographic keys from generation through destruction. Define states (active, suspended, compromised, destroyed) and authorized transitions.",
    frameworkMapping: "NIST PR.DS-P5 | ISO 27701 A.8.2.11 | SOC 2 CC6.1 | B4-KEY-04",
    evidenceRequired: [
      "Key lifecycle management policy",
      "Key state transition documentation",
      "Key inventory and status tracking",
      "Compromise response procedures",
      "End-of-life key destruction procedures",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "KEY-05",
    domain: "key_management",
    title: "Key Access Controls",
    description:
      "Implement strict access controls for encryption key operations. Enforce separation of duties between key administrators and data users, with multi-person authorization for sensitive operations.",
    frameworkMapping: "NIST PR.AC-P6 | ISO 27701 A.8.2.12 | SOC 2 CC6.3 | B4-KEY-05",
    evidenceRequired: [
      "Key access control matrix",
      "Separation of duties enforcement",
      "Multi-person authorization procedures",
      "Key access audit logs",
      "Privileged access reviews for key operations",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "KEY-06",
    domain: "key_management",
    title: "Key Backup and Recovery",
    description:
      "Implement secure backup and recovery procedures for encryption keys. Use key escrow with split knowledge and dual control for recovery of critical keys.",
    frameworkMapping: "NIST PR.IP-P4 | ISO 27701 A.8.2.13 | SOC 2 CC6.1 | B4-KEY-06",
    evidenceRequired: [
      "Key backup procedures with encryption",
      "Key escrow configuration",
      "Split knowledge/dual control implementation",
      "Recovery testing documentation",
      "Secure storage of backup keys",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "KEY-07",
    domain: "key_management",
    title: "Wallet Key Management",
    description:
      "Implement secure management of blockchain wallet private keys including generation, storage, backup, and recovery. Use multi-signature wallets for high-value operations.",
    frameworkMapping: "NIST PR.DS-P6 | ISO 27701 A.8.2.14 | SOC 2 CC6.1 | B4-BC-03",
    evidenceRequired: [
      "Wallet key generation procedures (air-gapped)",
      "Hardware wallet deployment",
      "Multi-signature configuration",
      "Seed phrase backup procedures",
      "Wallet recovery testing documentation",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "KEY-08",
    domain: "key_management",
    title: "Key Ceremony Procedures",
    description:
      "Conduct formal key ceremonies for generation and destruction of master keys and critical encryption keys. Document ceremonies with witnesses and maintain ceremony records.",
    frameworkMapping: "NIST PR.IP-P5 | ISO 27701 A.8.2.15 | SOC 2 CC6.1 | B4-KEY-07",
    evidenceRequired: [
      "Key ceremony procedures and scripts",
      "Ceremony participant requirements",
      "Ceremony execution records with witnesses",
      "Video/photo documentation of ceremonies",
      "Ceremony audit and attestation",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },

  // ============================================================================
  // ACCESS CONTROL CONTROLS (8 controls)
  // ============================================================================
  {
    controlId: "ACC-01",
    domain: "access_control",
    title: "Role-Based Access Control (RBAC)",
    description:
      "Implement role-based access control for all systems processing personal data. Define roles based on job functions with least-privilege permissions and regular access reviews.",
    frameworkMapping: "NIST PR.AC-P1 | ISO 27701 A.9.2.3 | SOC 2 CC6.3 | B4-ACC-01",
    evidenceRequired: [
      "RBAC policy and role definitions",
      "Role-to-permission mapping matrix",
      "Access provisioning procedures",
      "Quarterly access reviews",
      "Role assignment approval workflows",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "ACC-02",
    domain: "access_control",
    title: "Multi-Factor Authentication",
    description:
      "Require multi-factor authentication for all access to systems containing personal data. Implement phishing-resistant MFA (FIDO2, hardware tokens) for administrative access.",
    frameworkMapping: "NIST PR.AC-P7 | ISO 27701 A.9.4.2 | SOC 2 CC6.1 | B4-ACC-02",
    evidenceRequired: [
      "MFA policy and enforcement configuration",
      "MFA coverage audit (100% for PII systems)",
      "Phishing-resistant MFA for privileged accounts",
      "MFA exception register with justifications",
      "Recovery procedures for lost MFA devices",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "ACC-03",
    domain: "access_control",
    title: "Need-to-Know Access Principle",
    description:
      "Restrict access to personal data based on legitimate business need. Implement attribute-based access control where role-based access is insufficient for data sensitivity.",
    frameworkMapping: "NIST PR.AC-P4 | ISO 27701 A.9.1.1 | SOC 2 CC6.3 | B4-ACC-03",
    evidenceRequired: [
      "Need-to-know policy documentation",
      "Access request justification requirements",
      "Data classification-based access rules",
      "Attribute-based access control configuration",
      "Access denial logs and reviews",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "ACC-04",
    domain: "access_control",
    title: "Privileged Access Management",
    description:
      "Implement enhanced controls for privileged accounts accessing personal data. Use privileged access workstations, session recording, and just-in-time access provisioning.",
    frameworkMapping: "NIST PR.AC-P4 | ISO 27701 A.9.2.5 | SOC 2 CC6.2 | B4-ACC-04",
    evidenceRequired: [
      "Privileged access policy",
      "PAM tool deployment and configuration",
      "Just-in-time access implementation",
      "Session recording for privileged access",
      "Privileged access reviews (monthly)",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "ACC-05",
    domain: "access_control",
    title: "Access Provisioning and Deprovisioning",
    description:
      "Implement timely access provisioning aligned with HR processes. Ensure immediate access revocation upon termination and timely modification upon role changes.",
    frameworkMapping: "NIST PR.AC-P1 | ISO 27701 A.9.2.1 | SOC 2 CC6.2 | B4-ACC-05",
    evidenceRequired: [
      "Access provisioning procedures linked to HR",
      "Termination checklist with IT access revocation",
      "Access modification for role changes",
      "Orphaned account detection and remediation",
      "Provisioning/deprovisioning SLA compliance",
    ],
    frequency: "daily",
    status: "not_implemented",
  },
  {
    controlId: "ACC-06",
    domain: "access_control",
    title: "Access Certification Reviews",
    description:
      "Conduct periodic access certification reviews for all users with access to personal data. Managers must attest to the appropriateness of their team's access rights.",
    frameworkMapping: "NIST PR.AC-P1 | ISO 27701 A.9.2.4 | SOC 2 CC6.2 | B4-ACC-06",
    evidenceRequired: [
      "Access certification policy and schedule",
      "Certification campaign records",
      "Manager attestation documentation",
      "Remediation of inappropriate access",
      "Certification completion metrics",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "ACC-07",
    domain: "access_control",
    title: "Database Access Controls",
    description:
      "Implement granular access controls at the database level for tables and columns containing personal data. Use database activity monitoring to detect unauthorized queries.",
    frameworkMapping: "NIST PR.AC-P5 | ISO 27701 A.9.4.1 | SOC 2 CC6.1 | B4-ACC-07",
    evidenceRequired: [
      "Database access control configuration",
      "Column-level security implementation",
      "Database activity monitoring deployment",
      "Sensitive data access alerts",
      "Database access audit reports",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "ACC-08",
    domain: "access_control",
    title: "API Access Controls",
    description:
      "Implement authentication, authorization, and rate limiting for APIs processing personal data. Use OAuth 2.0 or equivalent with appropriate scopes for data access.",
    frameworkMapping: "NIST PR.AC-P5 | ISO 27701 A.9.4.3 | SOC 2 CC6.1 | B4-ACC-08",
    evidenceRequired: [
      "API authentication standards (OAuth 2.0)",
      "API authorization scope definitions",
      "Rate limiting configuration",
      "API key management procedures",
      "API access logging and monitoring",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },

  // ============================================================================
  // LOGGING CONTROLS (6 controls)
  // ============================================================================
  {
    controlId: "LOG-01",
    domain: "logging",
    title: "Privacy Event Audit Trail",
    description:
      "Maintain comprehensive audit trails for all access to and processing of personal data. Logs must capture who, what, when, and outcome for privacy-relevant events.",
    frameworkMapping: "NIST DE.CM-P1 | ISO 27701 A.12.4.1 | SOC 2 CC7.2 | B4-LOG-01",
    evidenceRequired: [
      "Audit logging standards for privacy events",
      "Log schema with required fields",
      "System coverage assessment",
      "Sample audit log extracts",
      "Log completeness validation",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "LOG-02",
    domain: "logging",
    title: "PII Scrubbing in Logs",
    description:
      "Implement automatic detection and scrubbing of personal data from application logs, error messages, and debug outputs. Prevent inadvertent PII exposure through logging.",
    frameworkMapping: "NIST CT.DP-P16 | ISO 27701 A.12.4.2 | SOC 2 P4.2 | B4-LOG-02",
    evidenceRequired: [
      "Log scrubbing policy and rules",
      "PII detection patterns and filters",
      "Scrubbing effectiveness testing",
      "Log scanning for PII violations",
      "Developer guidelines for safe logging",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "LOG-03",
    domain: "logging",
    title: "Log Retention and Protection",
    description:
      "Define and enforce retention periods for audit logs balancing compliance requirements with storage minimization. Protect logs from unauthorized modification or deletion.",
    frameworkMapping: "NIST PR.IP-P1 | ISO 27701 A.12.4.3 | SOC 2 CC7.2 | B4-LOG-03",
    evidenceRequired: [
      "Log retention policy by log type",
      "Immutable log storage configuration",
      "Log encryption at rest",
      "Access controls on log systems",
      "Log deletion procedures post-retention",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "LOG-04",
    domain: "logging",
    title: "Log Integrity Verification",
    description:
      "Implement mechanisms to detect tampering with audit logs including cryptographic hashing, blockchain-based anchoring, or write-once storage. Regularly verify log integrity.",
    frameworkMapping: "NIST PR.DS-P6 | ISO 27701 A.12.4.4 | SOC 2 CC7.2 | B4-LOG-04",
    evidenceRequired: [
      "Log integrity mechanism documentation",
      "Hash chain or anchoring implementation",
      "Integrity verification procedures",
      "Tamper detection alerts",
      "Regular integrity validation reports",
    ],
    frequency: "daily",
    status: "not_implemented",
  },
  {
    controlId: "LOG-05",
    domain: "logging",
    title: "DSAR Fulfillment Logging",
    description:
      "Maintain detailed logs of DSAR processing activities including request receipt, verification steps, data retrieval, review, and response delivery for accountability and audit purposes.",
    frameworkMapping: "NIST CT.DM-P8 | ISO 27701 A.7.3.9 | SOC 2 P6.1 | B4-LOG-05",
    evidenceRequired: [
      "DSAR workflow logging configuration",
      "Request-to-response audit trail",
      "Reviewer action logs",
      "Delivery confirmation records",
      "DSAR metrics and reporting",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "LOG-06",
    domain: "logging",
    title: "Blockchain Transaction Logging",
    description:
      "Maintain off-chain logs of blockchain transaction purposes and associated metadata. Link on-chain transaction hashes to off-chain processing records for auditability.",
    frameworkMapping: "NIST DE.CM-P2 | ISO 27701 A.12.4.5 | SOC 2 CC7.2 | B4-BC-04",
    evidenceRequired: [
      "Transaction-to-purpose mapping logs",
      "Off-chain metadata storage procedures",
      "Blockchain explorer integration",
      "Transaction audit trail reports",
      "Privacy-preserving transaction analysis",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },

  // ============================================================================
  // VENDOR RISK CONTROLS (8 controls)
  // ============================================================================
  {
    controlId: "VEN-01",
    domain: "vendor_risk",
    title: "Vendor Privacy Due Diligence",
    description:
      "Conduct privacy-focused due diligence before engaging vendors who will process personal data. Assess vendor privacy practices, certifications, and regulatory compliance.",
    frameworkMapping: "NIST ID.SC-P1 | ISO 27701 A.8.1.1 | SOC 2 CC9.2 | B4-VEN-01",
    evidenceRequired: [
      "Vendor privacy assessment questionnaire",
      "Completed assessments for all PII processors",
      "Vendor certification verification (SOC 2, ISO 27701)",
      "Privacy risk scoring methodology",
      "Due diligence approval workflows",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "VEN-02",
    domain: "vendor_risk",
    title: "Data Processing Agreements",
    description:
      "Execute comprehensive data processing agreements with all vendors processing personal data. Agreements must include GDPR Article 28 requirements and jurisdiction-specific addenda.",
    frameworkMapping: "NIST ID.SC-P2 | ISO 27701 A.8.1.2 | SOC 2 CC2.3 | GDPR Art. 28",
    evidenceRequired: [
      "DPA template approved by legal/DPO",
      "Executed DPAs with all processors",
      "DPA clause coverage verification",
      "Standard contractual clauses for transfers",
      "DPA renewal and update tracking",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "VEN-03",
    domain: "vendor_risk",
    title: "Sub-Processor Management",
    description:
      "Maintain visibility into and approval over sub-processors used by vendors. Implement notification and objection mechanisms for new sub-processor additions.",
    frameworkMapping: "NIST ID.SC-P3 | ISO 27701 A.8.1.3 | SOC 2 CC9.2 | GDPR Art. 28(2)",
    evidenceRequired: [
      "Sub-processor register by vendor",
      "Sub-processor approval workflow",
      "Notification mechanism documentation",
      "Objection procedures",
      "Sub-processor audit rights",
    ],
    frequency: "monthly",
    status: "not_implemented",
  },
  {
    controlId: "VEN-04",
    domain: "vendor_risk",
    title: "Cross-Border Transfer Safeguards",
    description:
      "Implement appropriate safeguards for international transfers of personal data to vendors. Use SCCs, binding corporate rules, or approved certification mechanisms.",
    frameworkMapping: "NIST ID.SC-P4 | ISO 27701 A.8.5.1 | SOC 2 P8.1 | GDPR Art. 44-49",
    evidenceRequired: [
      "Transfer impact assessments",
      "Standard contractual clauses execution",
      "Supplementary measures documentation",
      "Transfer mechanism register",
      "Data localization compliance evidence",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "VEN-05",
    domain: "vendor_risk",
    title: "Vendor Security Assessments",
    description:
      "Conduct periodic security assessments of vendors processing personal data. Review vendor security certifications, penetration test results, and incident history.",
    frameworkMapping: "NIST ID.SC-P5 | ISO 27701 A.8.1.4 | SOC 2 CC9.2 | B4-VEN-02",
    evidenceRequired: [
      "Vendor security assessment schedule",
      "Assessment questionnaires and responses",
      "SOC 2 Type II report reviews",
      "Penetration test result reviews",
      "Security finding remediation tracking",
    ],
    frequency: "annually",
    status: "not_implemented",
  },
  {
    controlId: "VEN-06",
    domain: "vendor_risk",
    title: "Vendor Incident Notification",
    description:
      "Ensure contractual requirements for vendor notification of security incidents affecting personal data. Define notification timeframes and required information.",
    frameworkMapping: "NIST RS.CO-P3 | ISO 27701 A.8.1.5 | SOC 2 CC7.5 | B4-VEN-03",
    evidenceRequired: [
      "Incident notification clauses in contracts",
      "Vendor incident contact registry",
      "Notification timeline requirements",
      "Vendor incident response assessment",
      "Vendor incident tracking and escalation",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "VEN-07",
    domain: "vendor_risk",
    title: "Vendor Data Return and Destruction",
    description:
      "Establish procedures for data return or destruction upon contract termination. Obtain destruction certificates and verify data removal from vendor systems.",
    frameworkMapping: "NIST ID.SC-P6 | ISO 27701 A.8.1.6 | SOC 2 P4.3 | B4-VEN-04",
    evidenceRequired: [
      "Data return/destruction contract clauses",
      "Termination data handling procedures",
      "Destruction certificate templates",
      "Received destruction certificates",
      "Post-termination verification audits",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "VEN-08",
    domain: "vendor_risk",
    title: "Blockchain Protocol Vendor Assessment",
    description:
      "Assess privacy characteristics of blockchain protocols and infrastructure providers. Evaluate transaction privacy, data availability, and regulatory compliance capabilities.",
    frameworkMapping: "NIST ID.SC-P7 | ISO 27701 A.8.1.7 | SOC 2 CC9.2 | B4-BC-05",
    evidenceRequired: [
      "Blockchain protocol privacy assessment",
      "Node operator agreements",
      "Validator/miner privacy considerations",
      "Protocol governance review",
      "Regulatory compliance capability assessment",
    ],
    frequency: "annually",
    status: "not_implemented",
  },

  // ============================================================================
  // CODE SECURITY CONTROLS (6 controls)
  // ============================================================================
  {
    controlId: "CODE-01",
    domain: "code_security",
    title: "Smart Contract Privacy Audit",
    description:
      "Conduct specialized privacy audits of smart contracts before deployment. Review for PII storage, access controls, data minimization, and erasure capabilities.",
    frameworkMapping: "NIST CT.PO-P5 | ISO 27701 A.14.2.1 | SOC 2 CC8.1 | B4-CODE-01",
    evidenceRequired: [
      "Smart contract privacy audit methodology",
      "Audit reports for all deployed contracts",
      "PII storage prevention verification",
      "Access control review findings",
      "Remediation tracking for findings",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "CODE-02",
    domain: "code_security",
    title: "Privacy-by-Design Code Reviews",
    description:
      "Integrate privacy requirements into code review processes. Review code for proper consent checking, data minimization, secure data handling, and privacy control implementation.",
    frameworkMapping: "NIST CT.PO-P6 | ISO 27701 A.14.2.2 | SOC 2 CC8.1 | B4-CODE-02",
    evidenceRequired: [
      "Privacy-focused code review checklist",
      "Code review records with privacy findings",
      "Developer training on privacy coding",
      "Static analysis rules for privacy",
      "Privacy-related pull request approvals",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "CODE-03",
    domain: "code_security",
    title: "Privacy Linter Implementation",
    description:
      "Deploy automated privacy linting tools in CI/CD pipelines to detect potential privacy violations including hardcoded PII, insecure logging, and missing consent checks.",
    frameworkMapping: "NIST CT.PO-P7 | ISO 27701 A.14.2.3 | SOC 2 CC8.1 | B4-CODE-03",
    evidenceRequired: [
      "Privacy linter tool selection and configuration",
      "CI/CD pipeline integration evidence",
      "Linter rule documentation",
      "False positive/negative tuning",
      "Linter violation trend reports",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
  {
    controlId: "CODE-04",
    domain: "code_security",
    title: "Secure SDLC Integration",
    description:
      "Embed privacy requirements throughout the software development lifecycle from requirements through deployment. Include privacy acceptance criteria in user stories.",
    frameworkMapping: "NIST CT.PO-P8 | ISO 27701 A.14.1.1 | SOC 2 CC8.1 | B4-CODE-04",
    evidenceRequired: [
      "Privacy requirements in SDLC documentation",
      "Privacy acceptance criteria templates",
      "Sprint privacy review evidence",
      "Privacy sign-off for releases",
      "Privacy debt tracking and prioritization",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "CODE-05",
    domain: "code_security",
    title: "Third-Party Library Privacy Assessment",
    description:
      "Assess privacy implications of third-party libraries and SDKs before integration. Review data collection practices, tracking capabilities, and license terms.",
    frameworkMapping: "NIST ID.SC-P8 | ISO 27701 A.14.2.4 | SOC 2 CC8.1 | B4-CODE-05",
    evidenceRequired: [
      "Third-party library approval process",
      "Library privacy assessment records",
      "Data flow analysis for libraries",
      "Library update and patching procedures",
      "Prohibited library/SDK list",
    ],
    frequency: "per_request",
    status: "not_implemented",
  },
  {
    controlId: "CODE-06",
    domain: "code_security",
    title: "Privacy Testing Automation",
    description:
      "Implement automated privacy testing including data flow validation, consent enforcement testing, and DSAR simulation. Include privacy tests in regression suites.",
    frameworkMapping: "NIST CT.PO-P9 | ISO 27701 A.14.2.5 | SOC 2 CC8.1 | B4-CODE-06",
    evidenceRequired: [
      "Privacy test case documentation",
      "Automated test suite configuration",
      "Test execution reports",
      "DSAR simulation test results",
      "Consent flow testing evidence",
    ],
    frequency: "continuous",
    status: "not_implemented",
  },
];

export const getControlsByDomain = (domain: PrivacyControlDomain): PrivacyControl[] => {
  return COMPREHENSIVE_PRIVACY_CONTROLS.filter((control) => control.domain === domain);
};

export const getControlById = (controlId: string): PrivacyControl | undefined => {
  return COMPREHENSIVE_PRIVACY_CONTROLS.find((control) => control.controlId === controlId);
};

export const getControlStats = () => {
  const domains = [
    "governance",
    "technical_privacy",
    "individual_rights",
    "security_incident",
    "data_minimization",
    "code_security",
    "key_management",
    "access_control",
    "logging",
    "vendor_risk",
  ] as const;

  return {
    total: COMPREHENSIVE_PRIVACY_CONTROLS.length,
    byDomain: domains.reduce(
      (acc, domain) => {
        acc[domain] = COMPREHENSIVE_PRIVACY_CONTROLS.filter((c) => c.domain === domain).length;
        return acc;
      },
      {} as Record<PrivacyControlDomain, number>,
    ),
    byFrequency: {
      per_request: COMPREHENSIVE_PRIVACY_CONTROLS.filter((c) => c.frequency === "per_request")
        .length,
      continuous: COMPREHENSIVE_PRIVACY_CONTROLS.filter((c) => c.frequency === "continuous").length,
      daily: COMPREHENSIVE_PRIVACY_CONTROLS.filter((c) => c.frequency === "daily").length,
      weekly: COMPREHENSIVE_PRIVACY_CONTROLS.filter((c) => c.frequency === "weekly").length,
      monthly: COMPREHENSIVE_PRIVACY_CONTROLS.filter((c) => c.frequency === "monthly").length,
      annually: COMPREHENSIVE_PRIVACY_CONTROLS.filter((c) => c.frequency === "annually").length,
    },
  };
};
