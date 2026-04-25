/**
 * Policy Documents Seed Data
 *
 * Production-ready policy documents for crypto/blockchain compliance
 * Covers GDPR, SOC 2, ISO 27001, MiCA, and DORA frameworks
 */

import { storage } from "../storage";
import { addMonths, subDays, subMonths } from "date-fns";
import { logger } from "../logger";

export async function seedPolicyDocuments() {
  logger.info("🔄 Seeding policy documents...");

  try {
    const now = new Date();

    const policyDocuments = [
      // ============================================
      // PRIVACY POLICY (GDPR, CCPA)
      // ============================================
      {
        title: "Global Privacy Policy",
        type: "privacy_policy",
        category: "Privacy Policy",
        frameworks: ["GDPR", "CCPA", "LGPD"],
        status: "published" as const,
        version: "3.2",
        owner: "Data Protection Officer",
        description:
          "Comprehensive privacy policy governing the collection, processing, and protection of personal data across all jurisdictions.",
        content: `# Global Privacy Policy

## 1. Introduction and Scope

This Global Privacy Policy ("Policy") establishes the framework for how ${"{COMPANY_NAME}"} ("we," "us," or "our") collects, processes, stores, and protects personal data in connection with our blockchain and cryptocurrency services.

This Policy applies to:
- All customers and users of our platform
- Prospective customers who engage with our services
- Business partners and vendors
- Website visitors and application users

## 2. Legal Basis for Processing

We process personal data under the following legal bases as defined by Article 6 of the GDPR:
- **Consent**: Where you have given explicit consent for specific processing activities
- **Contract Performance**: Processing necessary to fulfill our contractual obligations
- **Legal Obligation**: Processing required to comply with applicable laws (AML, KYC requirements)
- **Legitimate Interest**: Processing for our legitimate business interests, balanced against your rights

## 3. Categories of Personal Data Collected

### 3.1 Identity Information
- Full legal name and any aliases
- Date of birth and nationality
- Government-issued identification documents
- Photographs for identity verification

### 3.2 Contact Information
- Email addresses
- Phone numbers
- Physical addresses

### 3.3 Financial and Transaction Data
- Wallet addresses (public blockchain data)
- Transaction history and patterns
- Banking information for fiat operations
- Source of funds documentation

### 3.4 Technical Data
- IP addresses and geolocation data
- Device identifiers and browser information
- Usage patterns and session data

## 4. Data Subject Rights

Under GDPR, CCPA, and other applicable regulations, you have the following rights:

- **Right of Access**: Request a copy of your personal data
- **Right to Rectification**: Correct inaccurate personal data
- **Right to Erasure**: Request deletion of personal data (subject to legal retention requirements)
- **Right to Portability**: Receive your data in a structured, machine-readable format
- **Right to Object**: Object to processing based on legitimate interests
- **Right to Restrict Processing**: Limit how we use your data

## 5. Data Retention

We retain personal data for the minimum period necessary to:
- Fulfill the purposes for which it was collected
- Comply with legal and regulatory requirements (minimum 5 years for AML purposes)
- Defend against legal claims

## 6. International Data Transfers

When transferring data outside the EEA, we implement:
- Standard Contractual Clauses (SCCs)
- Binding Corporate Rules where applicable
- Adequacy decisions where available

## 7. Security Measures

We implement comprehensive technical and organizational measures including:
- Encryption at rest and in transit (AES-256, TLS 1.3)
- Multi-factor authentication
- Regular security assessments and penetration testing
- Access controls based on least privilege principle

## 8. Contact Information

Data Protection Officer: dpo@${"{COMPANY_DOMAIN}"}
Data Subject Access Requests: dsar@${"{COMPANY_DOMAIN}"}

**Effective Date**: ${now.toISOString().split("T")[0]}
**Last Updated**: ${now.toISOString().split("T")[0]}
**Next Review**: ${addMonths(now, 12).toISOString().split("T")[0]}`,
        publishedAt: subDays(now, 30),
        nextReviewDate: addMonths(now, 12),
        lastReviewedAt: subDays(now, 30),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // DATA PROTECTION (GDPR, ISO 27001)
      // ============================================
      {
        title: "Data Protection and Privacy Framework",
        type: "data_protection",
        category: "Data Protection",
        frameworks: ["GDPR", "ISO 27001"],
        status: "published" as const,
        version: "2.1",
        owner: "Chief Privacy Officer",
        description:
          "Framework establishing data protection principles, governance structure, and accountability mechanisms.",
        content: `# Data Protection and Privacy Framework

## 1. Purpose

This framework establishes the governance structure and operational principles for protecting personal data in accordance with GDPR Article 5 principles and ISO 27001 information security requirements.

## 2. Data Protection Principles

### 2.1 Lawfulness, Fairness, and Transparency
All data processing activities must:
- Have a valid legal basis
- Be conducted in a fair manner
- Be transparent to data subjects

### 2.2 Purpose Limitation
Personal data shall be collected for specified, explicit, and legitimate purposes and not further processed in an incompatible manner.

### 2.3 Data Minimization
We collect only data that is adequate, relevant, and limited to what is necessary for the specified purposes.

### 2.4 Accuracy
Personal data must be accurate and kept up to date. Inaccurate data must be rectified or erased without delay.

### 2.5 Storage Limitation
Personal data is retained only for as long as necessary for the purposes of processing.

### 2.6 Integrity and Confidentiality
Technical and organizational measures ensure appropriate security of personal data.

### 2.7 Accountability
We maintain documentation demonstrating compliance with data protection principles.

## 3. Governance Structure

### 3.1 Data Protection Officer (DPO)
- Reports directly to the Board
- Independent in exercising tasks
- Contact point for supervisory authorities

### 3.2 Privacy Steering Committee
- Reviews privacy risks quarterly
- Approves DPIAs for high-risk processing
- Monitors compliance metrics

### 3.3 Data Stewards
- Appointed for each business unit
- Maintain data inventories
- Implement data protection controls

## 4. Data Protection Impact Assessments (DPIA)

DPIAs are mandatory when processing is likely to result in high risk, including:
- Systematic monitoring of public areas
- Large-scale processing of special categories of data
- Blockchain-based identity verification systems
- Automated decision-making with legal effects

## 5. Records of Processing Activities (RoPA)

We maintain comprehensive records including:
- Purposes of processing
- Categories of data subjects and personal data
- Recipients and international transfers
- Retention periods
- Security measures

## 6. Breach Notification

### 6.1 Internal Reporting
All suspected breaches must be reported within 24 hours to the Security Operations Center.

### 6.2 Regulatory Notification
Notifiable breaches reported to supervisory authorities within 72 hours.

### 6.3 Data Subject Notification
High-risk breaches communicated to affected individuals without undue delay.

**Document Control**
Version: 2.1 | Approved by: Board of Directors | Next Review: ${addMonths(now, 12).toISOString().split("T")[0]}`,
        publishedAt: subDays(now, 60),
        nextReviewDate: addMonths(now, 12),
        lastReviewedAt: subDays(now, 60),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // ACCESS CONTROL (SOC 2, ISO 27001)
      // ============================================
      {
        title: "Access Control and Identity Management Policy",
        type: "access_control",
        category: "Access Control",
        frameworks: ["SOC 2", "ISO 27001", "NIST CSF"],
        status: "published" as const,
        version: "4.0",
        owner: "Chief Information Security Officer",
        description:
          "Defines requirements for user authentication, authorization, and access management across all systems and applications.",
        content: `# Access Control and Identity Management Policy

## 1. Purpose and Scope

This policy establishes requirements for managing access to information systems, ensuring that only authorized individuals can access sensitive data and system resources.

## 2. Principles

### 2.1 Least Privilege
Users are granted only the minimum access necessary to perform their job functions.

### 2.2 Need-to-Know
Access to sensitive information is restricted based on business necessity.

### 2.3 Segregation of Duties
Critical functions are divided among multiple individuals to prevent fraud and errors.

## 3. User Account Management

### 3.1 Account Provisioning
- All access requests require manager approval
- Account creation within 24 hours of approved request
- Unique user identifiers assigned to each individual
- No shared or generic accounts permitted

### 3.2 Account Modification
- Role changes trigger access review
- Temporary access expires automatically
- Privileged access requires additional approval

### 3.3 Account Termination
- Access revoked within 4 hours of termination
- Immediate revocation for involuntary terminations
- Exit interviews include access return verification

## 4. Authentication Requirements

### 4.1 Password Policy
- Minimum 14 characters for standard users
- Minimum 20 characters for privileged accounts
- Complexity: uppercase, lowercase, numbers, symbols
- Password history: last 24 passwords
- Maximum age: 90 days (365 for service accounts with MFA)

### 4.2 Multi-Factor Authentication (MFA)
Required for:
- All remote access
- Privileged accounts
- Access to critical systems
- Customer-facing portals

Approved methods:
- Hardware tokens (FIDO2)
- Authenticator applications
- Biometric verification

### 4.3 Session Management
- Idle timeout: 15 minutes
- Maximum session: 8 hours
- Concurrent session limits enforced

## 5. Authorization and Role-Based Access Control (RBAC)

### 5.1 Role Definitions
| Role | Access Level | Approval Required |
|------|-------------|-------------------|
| Viewer | Read-only | Manager |
| Analyst | Read + Limited Write | Manager + Data Owner |
| Administrator | Full Access | CISO + Manager |
| Super Admin | System-wide | CEO + CISO |

### 5.2 Access Reviews
- Quarterly reviews for privileged access
- Annual reviews for standard access
- Certification by data owners required

## 6. Privileged Access Management

### 6.1 Just-in-Time Access
Privileged access granted for limited time periods with automatic revocation.

### 6.2 Privileged Session Monitoring
All privileged sessions are recorded and subject to audit.

### 6.3 Emergency Access
Break-glass procedures documented with post-incident review required.

## 7. Remote Access

- VPN required for all remote connections
- Device compliance verified before connection
- Split tunneling prohibited
- Geo-restrictions enforced

## 8. Audit and Monitoring

- All access attempts logged (success and failure)
- Real-time alerting for anomalous access patterns
- Log retention: minimum 1 year
- Monthly access reports to management

**Document Control**
Version: 4.0 | Classification: Internal | Owner: CISO`,
        publishedAt: subDays(now, 90),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 90),
        reviewFrequencyMonths: 6,
      },

      // ============================================
      // INCIDENT RESPONSE (SOC 2, ISO 27001, DORA)
      // ============================================
      {
        title: "Security Incident Response Plan",
        type: "incident_response",
        category: "Incident Response",
        frameworks: ["SOC 2", "ISO 27001", "DORA", "NIST CSF"],
        status: "published" as const,
        version: "3.5",
        owner: "Chief Information Security Officer",
        description:
          "Comprehensive incident response procedures for identifying, containing, eradicating, and recovering from security incidents.",
        content: `# Security Incident Response Plan

## 1. Purpose

This plan establishes procedures for responding to security incidents to minimize impact, preserve evidence, and ensure rapid recovery of business operations.

## 2. Scope

This plan applies to all information security incidents affecting:
- IT systems and infrastructure
- Personal data (triggers GDPR obligations)
- Customer data and transactions
- Blockchain and cryptocurrency operations
- Third-party systems containing our data

## 3. Incident Classification

### 3.1 Severity Levels

| Level | Description | Response Time | Escalation |
|-------|-------------|---------------|------------|
| Critical (P1) | Active breach, data exfiltration, ransomware | Immediate | CEO, Board |
| High (P2) | Potential breach, system compromise | 1 hour | CISO, Legal |
| Medium (P3) | Suspicious activity, policy violation | 4 hours | Security Manager |
| Low (P4) | Minor incidents, failed attacks | 24 hours | Security Team |

### 3.2 Incident Categories
- Data Breach (personal data compromised)
- Malware/Ransomware
- Unauthorized Access
- Denial of Service
- Insider Threat
- Smart Contract Exploit
- Private Key Compromise
- Phishing/Social Engineering

## 4. Incident Response Team (IRT)

### 4.1 Core Team
- **Incident Commander**: CISO or delegate
- **Technical Lead**: Senior Security Engineer
- **Communications Lead**: VP Communications
- **Legal Counsel**: General Counsel
- **HR Representative**: For insider incidents

### 4.2 Extended Team (as needed)
- External forensics firm (on retainer)
- Law enforcement liaison
- Regulatory affairs specialist
- Crisis management consultant

## 5. Response Phases

### 5.1 Detection and Identification
- Monitor security alerts 24/7/365
- Triage and validate alerts within 15 minutes
- Document initial findings in incident ticket
- Assign severity and category

### 5.2 Containment
**Short-term Containment**
- Isolate affected systems
- Block malicious IPs/domains
- Disable compromised accounts
- Preserve volatile evidence

**Long-term Containment**
- Implement temporary fixes
- Enhance monitoring
- Prepare for eradication

### 5.3 Eradication
- Remove malware and artifacts
- Patch vulnerabilities
- Reset compromised credentials
- Verify clean system state

### 5.4 Recovery
- Restore from clean backups
- Gradual return to production
- Enhanced monitoring period (30 days)
- Verify business function restoration

### 5.5 Post-Incident Activities
- Conduct lessons learned session within 5 business days
- Update playbooks and procedures
- Implement preventive controls
- Report to relevant stakeholders

## 6. Regulatory Notification Requirements

### 6.1 GDPR (72 hours)
Notify supervisory authority if breach likely to result in risk to individuals.

### 6.2 DORA (Major ICT Incidents)
- Initial notification: within 4 hours
- Intermediate report: within 72 hours
- Final report: within 1 month

### 6.3 SEC/CFTC
Disclosure requirements for material cybersecurity incidents.

## 7. Communication Templates

Pre-approved templates maintained for:
- Internal stakeholder notification
- Customer notification
- Regulatory notification
- Press statement
- Law enforcement report

## 8. Testing and Exercises

- Tabletop exercises: Quarterly
- Technical simulations: Semi-annually
- Full-scale exercises: Annually
- Plan review and updates: After each exercise

**Document Control**
Version: 3.5 | Classification: Confidential | Last Tested: ${subDays(now, 45).toISOString().split("T")[0]}`,
        publishedAt: subDays(now, 45),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 45),
        reviewFrequencyMonths: 6,
      },

      // ============================================
      // DATA RETENTION (GDPR, MiCA)
      // ============================================
      {
        title: "Data Retention and Disposal Policy",
        type: "data_retention",
        category: "Data Retention",
        frameworks: ["GDPR", "MiCA", "SOC 2"],
        status: "published" as const,
        version: "2.0",
        owner: "Data Protection Officer",
        description:
          "Establishes retention periods for all data categories and secure disposal procedures.",
        content: `# Data Retention and Disposal Policy

## 1. Purpose

This policy establishes retention periods for all categories of data and procedures for secure disposal, ensuring compliance with legal requirements while minimizing data holding risks.

## 2. Guiding Principles

- **Minimization**: Retain data only as long as necessary
- **Legal Compliance**: Meet all regulatory retention requirements
- **Defensibility**: Maintain documentation of retention decisions
- **Security**: Secure storage throughout retention period
- **Destruction**: Irreversible disposal when retention ends

## 3. Retention Schedule

### 3.1 Customer Data

| Data Category | Retention Period | Legal Basis |
|--------------|------------------|-------------|
| KYC/Identity Documents | 5 years post-relationship | AML Directive |
| Transaction Records | 7 years | MiCA, Tax regulations |
| Account Information | Duration of relationship + 5 years | Contract + AML |
| Communication Records | 3 years | Business necessity |
| Consent Records | Duration of consent + 3 years | GDPR accountability |

### 3.2 Employee Data

| Data Category | Retention Period | Legal Basis |
|--------------|------------------|-------------|
| Personnel Files | 7 years post-employment | Labor law |
| Payroll Records | 7 years | Tax requirements |
| Training Records | 5 years post-employment | Regulatory |
| Background Checks | Duration of employment | Proportionality |

### 3.3 Operational Data

| Data Category | Retention Period | Legal Basis |
|--------------|------------------|-------------|
| Audit Logs | 7 years | SOC 2, DORA |
| Security Logs | 1 year (5 years if incident) | ISO 27001 |
| System Backups | 90 days standard, 1 year critical | Business continuity |
| Contracts | 10 years post-expiration | Statute of limitations |

### 3.4 Blockchain-Specific Considerations

**On-Chain Data**
Public blockchain data is immutable. Mitigation strategies:
- Minimize personal data written to chain
- Use pseudonymization and hashing
- Store sensitive data off-chain with chain reference

**Off-Chain Data Linked to Blockchain**
- Wallet-to-identity mappings: Apply standard retention
- Smart contract deployment records: Permanent (operational necessity)
- Private key escrow: Secure destruction upon relationship end

## 4. Retention Triggers

### 4.1 Legal Hold
When litigation is anticipated or ongoing:
- Suspend normal disposal procedures
- Preserve all potentially relevant data
- Document hold scope and affected systems
- Release only upon Legal Counsel approval

### 4.2 Regulatory Investigation
Extended retention as directed by regulators.

### 4.3 Data Subject Request
Retention may be shortened by erasure request (subject to legal obligations).

## 5. Disposal Procedures

### 5.1 Electronic Data
- Standard data: Cryptographic erasure or secure deletion
- Confidential data: DoD 5220.22-M or NIST 800-88 compliant
- Critical/Secret: Physical destruction of media

### 5.2 Physical Documents
- Shredding (cross-cut, minimum P-4)
- Incineration for highly sensitive documents
- Certificate of destruction obtained

### 5.3 Third-Party Disposal
- Approved vendors only
- Contractual destruction requirements
- Verification of destruction

## 6. Crypto-Shredding for Blockchain Data

For data that cannot be deleted from blockchain:
1. Destroy all encryption keys
2. Verify key destruction across all backups
3. Document destruction for compliance evidence
4. Maintain proof of key management lifecycle

## 7. Exceptions Process

Requests to deviate from standard retention require:
- Business justification
- Risk assessment
- DPO approval
- Documentation of decision

**Document Control**
Version: 2.0 | Owner: DPO | Schedule Review: Annual`,
        publishedAt: subDays(now, 120),
        nextReviewDate: addMonths(now, 9),
        lastReviewedAt: subDays(now, 120),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // THIRD PARTY MANAGEMENT (SOC 2, DORA)
      // ============================================
      {
        title: "Third-Party Risk Management Policy",
        type: "third_party_management",
        category: "Third Party Management",
        frameworks: ["SOC 2", "DORA", "ISO 27001"],
        status: "published" as const,
        version: "2.5",
        owner: "Chief Risk Officer",
        description:
          "Framework for assessing, managing, and monitoring risks associated with third-party vendors and service providers.",
        content: `# Third-Party Risk Management Policy

## 1. Purpose

This policy establishes requirements for managing risks associated with third-party vendors, service providers, and partners who access, process, or store company or customer data.

## 2. Scope

Applies to all third parties including:
- Cloud service providers
- Software vendors
- Professional service firms
- Blockchain infrastructure providers
- Custodians and liquidity providers
- Data processors and sub-processors

## 3. Third-Party Classification

### 3.1 Risk Tiers

| Tier | Criteria | Due Diligence | Monitoring |
|------|----------|---------------|------------|
| Critical | Access to customer data, financial systems, or critical infrastructure | Full assessment | Continuous |
| High | Access to internal systems or confidential data | Comprehensive | Quarterly |
| Medium | Limited system access, operational support | Standard | Semi-annual |
| Low | No system access, non-sensitive services | Basic | Annual |

### 3.2 Criticality Factors
- Volume and sensitivity of data accessed
- System integration depth
- Business continuity impact
- Regulatory implications
- Concentration risk

## 4. Vendor Assessment Process

### 4.1 Pre-Engagement
1. **Business Justification**: Document need and alternatives considered
2. **Initial Screening**: Basic due diligence on company viability
3. **Security Questionnaire**: Complete vendor assessment questionnaire
4. **Document Review**: SOC 2 reports, ISO certifications, penetration test results
5. **Risk Rating**: Assign tier and document findings

### 4.2 Required Documentation by Tier

**Critical Tier**
- SOC 2 Type II report (annual)
- Penetration test results (annual)
- Business continuity/DR plans
- Insurance certificates
- Financial statements
- Regulatory compliance attestations

**High Tier**
- SOC 2 Type II or ISO 27001 certificate
- Security questionnaire completion
- Incident response procedures

**Medium/Low Tier**
- Basic security questionnaire
- Terms of service review

## 5. Contractual Requirements

### 5.1 Mandatory Clauses
- Data protection and confidentiality
- Security requirements and standards
- Right to audit
- Breach notification (24-hour requirement)
- Sub-processor approval requirements
- Termination and data return provisions
- Insurance requirements

### 5.2 DORA-Specific Requirements
For ICT third-party service providers:
- Clear description of ICT services
- Data processing locations
- Service level agreements
- Termination rights and exit strategies
- Cooperation with regulatory authorities

## 6. Ongoing Monitoring

### 6.1 Performance Monitoring
- SLA compliance tracking
- Incident and issue management
- Relationship management meetings

### 6.2 Risk Monitoring
- Security posture assessments
- Regulatory compliance status
- Financial health monitoring
- Threat intelligence (supply chain risks)

### 6.3 Reassessment Triggers
- Material changes to services
- Security incidents
- Regulatory findings
- Merger/acquisition activity
- Material subcontractor changes

## 7. Concentration Risk Management

- Maintain inventory of critical dependencies
- Assess single points of failure
- Develop alternative provider strategies
- Document exit and transition plans

## 8. Incident Management

### 8.1 Vendor Incidents
- Vendors must notify within 24 hours
- Joint incident response when needed
- Root cause analysis required
- Remediation plan with timelines

### 8.2 Contract Breach
- Document violations
- Escalate per governance framework
- Consider relationship termination

## 9. Exit Management

- Transition plan required for critical vendors
- Data retrieval and destruction verification
- Knowledge transfer requirements
- Minimum 90-day notice period

**Document Control**
Version: 2.5 | Owner: CRO | Governance: Risk Committee`,
        publishedAt: subDays(now, 75),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 75),
        reviewFrequencyMonths: 6,
      },

      // ============================================
      // INFORMATION SECURITY (ISO 27001, SOC 2)
      // ============================================
      {
        title: "Information Security Policy",
        type: "information_security",
        category: "Information Security",
        frameworks: ["ISO 27001", "SOC 2", "NIST CSF"],
        status: "published" as const,
        version: "5.0",
        owner: "Chief Information Security Officer",
        description:
          "Master information security policy establishing the security framework, governance, and control objectives.",
        content: `# Information Security Policy

## 1. Policy Statement

Information security is critical to our business operations and the trust our customers place in us. This policy establishes the framework for protecting information assets against all threats, internal or external, deliberate or accidental.

## 2. Objectives

- Protect confidentiality, integrity, and availability of information
- Ensure compliance with legal, regulatory, and contractual obligations
- Maintain customer trust and confidence
- Support business objectives through secure operations
- Foster a security-aware culture

## 3. Scope

This policy applies to:
- All employees, contractors, and third parties
- All information assets regardless of format
- All systems, networks, and applications
- All locations, including remote work environments

## 4. Information Security Framework

### 4.1 Governance Structure

**Board of Directors**
- Ultimate accountability for information security
- Approves security strategy and budget
- Reviews significant security risks

**Security Steering Committee**
- Strategic direction for security program
- Risk acceptance decisions
- Policy approval

**Chief Information Security Officer (CISO)**
- Day-to-day security program management
- Security operations oversight
- Incident response leadership

### 4.2 Risk Management

- Annual risk assessments
- Continuous threat monitoring
- Risk treatment decisions documented
- Risk appetite defined by Board

## 5. Asset Management

### 5.1 Asset Classification

| Classification | Description | Handling Requirements |
|---------------|-------------|----------------------|
| Public | Approved for public release | No restrictions |
| Internal | General business information | Internal access only |
| Confidential | Sensitive business data | Need-to-know, encrypted |
| Secret | Critical/regulated data | Strict access control, encryption, audit |

### 5.2 Cryptocurrency Asset Security
- Multi-signature wallets for significant holdings
- Hardware security modules for key storage
- Cold storage for majority of assets
- Segregated hot wallet limits

## 6. Control Domains

### 6.1 Human Resource Security
- Background checks for all employees
- Security awareness training (annual)
- Acceptable use policies
- Secure offboarding procedures

### 6.2 Physical Security
- Data center access controls
- Environmental protections
- Visitor management
- Clear desk/clear screen policy

### 6.3 Operations Security
- Change management procedures
- Capacity planning
- Malware protection
- Logging and monitoring
- Vulnerability management

### 6.4 Communications Security
- Network segmentation
- Encryption in transit
- Email security
- Remote access controls

### 6.5 Cryptography
- Approved algorithms (AES-256, RSA-4096, ECDSA)
- Key management procedures
- Certificate lifecycle management
- Hardware security module usage

### 6.6 Application Security
- Secure development lifecycle
- Code review and testing
- Smart contract audits
- Penetration testing

## 7. Compliance

### 7.1 Regulatory Requirements
- GDPR data protection
- SOC 2 trust services criteria
- ISO 27001 control objectives
- Industry-specific requirements (MiCA, DORA)

### 7.2 Internal Audit
- Annual internal security audit
- Control effectiveness testing
- Gap analysis and remediation

### 7.3 External Audit
- Annual SOC 2 Type II audit
- ISO 27001 certification maintenance
- Regulatory examinations

## 8. Enforcement

Violations of this policy may result in:
- Disciplinary action up to termination
- Civil or criminal penalties
- Contract termination for third parties

## 9. Policy Maintenance

- Annual review and update
- Event-triggered reviews
- Version control and distribution

**Document Control**
Version: 5.0 | Classification: Internal | Approved: Board of Directors`,
        publishedAt: subDays(now, 180),
        nextReviewDate: addMonths(now, 3),
        lastReviewedAt: subDays(now, 30),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // BUSINESS CONTINUITY (ISO 27001, DORA)
      // ============================================
      {
        title: "Business Continuity and Disaster Recovery Policy",
        type: "business_continuity",
        category: "Business Continuity",
        frameworks: ["ISO 27001", "DORA", "SOC 2"],
        status: "published" as const,
        version: "3.0",
        owner: "Chief Operating Officer",
        description:
          "Framework for maintaining business operations during disruptions and recovering from disasters.",
        content: `# Business Continuity and Disaster Recovery Policy

## 1. Purpose

This policy establishes the framework for ensuring critical business operations can continue during disruptions and recover from disasters within acceptable timeframes.

## 2. Scope

Applies to:
- All critical business processes
- IT systems and infrastructure
- Third-party service dependencies
- Personnel and facilities

## 3. Objectives

- Minimize disruption to critical operations
- Protect personnel safety
- Preserve customer data and assets
- Meet regulatory requirements (DORA)
- Enable timely recovery

## 4. Business Impact Analysis

### 4.1 Critical Process Classification

| Priority | Recovery Objective | Examples |
|----------|-------------------|----------|
| P1 - Critical | RTO: 4 hours, RPO: 1 hour | Trading systems, custody operations |
| P2 - Essential | RTO: 24 hours, RPO: 4 hours | Customer portal, compliance systems |
| P3 - Important | RTO: 72 hours, RPO: 24 hours | Reporting, analytics |
| P4 - Normal | RTO: 1 week, RPO: 48 hours | Development, training systems |

### 4.2 Cryptocurrency-Specific Considerations
- Wallet access continuity
- Key recovery procedures
- Multi-signature quorum availability
- Blockchain node redundancy

## 5. Business Continuity Strategies

### 5.1 IT Infrastructure
- Geographically distributed data centers
- Active-active or active-passive configurations
- Automated failover where possible
- Cloud-based disaster recovery

### 5.2 Data Protection
- Real-time replication for critical data
- Hourly snapshots for essential systems
- Daily backups with offsite storage
- Annual backup restoration testing

### 5.3 Personnel
- Remote work capability
- Cross-training for critical roles
- Succession planning
- Emergency contact procedures

### 5.4 Facilities
- Alternate work locations
- Work-from-home readiness
- Essential supplies and equipment

## 6. Disaster Recovery Procedures

### 6.1 Activation Criteria
- Extended system outage (>2 hours for P1)
- Data center unavailability
- Regional disaster affecting operations
- Cyber incident requiring full recovery

### 6.2 Recovery Team Structure
- **Incident Commander**: COO or delegate
- **IT Recovery Lead**: CTO or delegate
- **Business Recovery Lead**: Department heads
- **Communications Lead**: VP Communications
- **Security Lead**: CISO

### 6.3 Recovery Phases
1. **Assessment** (0-2 hours): Evaluate damage, activate team
2. **Stabilization** (2-8 hours): Contain damage, implement workarounds
3. **Recovery** (8-72 hours): Restore systems per priority
4. **Normalization** (72+ hours): Return to standard operations

## 7. DORA Compliance Requirements

### 7.1 ICT Risk Management
- Comprehensive ICT risk assessment
- Business function to ICT dependency mapping
- Recovery time and point objectives defined

### 7.2 ICT-Related Incident Management
- Classification of ICT-related incidents
- Reporting to competent authorities
- Root cause analysis requirements

### 7.3 Digital Operational Resilience Testing
- Threat-led penetration testing
- Scenario-based continuity testing
- Testing of ICT third-party dependencies

## 8. Testing and Exercises

### 8.1 Testing Schedule

| Test Type | Frequency | Scope |
|-----------|-----------|-------|
| Tabletop Exercise | Quarterly | Leadership team |
| Component Testing | Monthly | Individual systems |
| Integrated Testing | Semi-annual | Cross-system recovery |
| Full DR Exercise | Annual | Complete failover |

### 8.2 Test Documentation
- Test plans and scripts
- Results and observations
- Improvement actions
- Evidence for auditors

## 9. Plan Maintenance

- Annual full review
- Updates after organizational changes
- Updates after test findings
- Version control maintained

## 10. Communication Protocols

### 10.1 Internal Communication
- Emergency notification system
- Status update cadence
- Escalation procedures

### 10.2 External Communication
- Customer notification templates
- Regulatory notification procedures
- Media statement approval process

**Document Control**
Version: 3.0 | Classification: Confidential | Last Tested: ${subDays(now, 60).toISOString().split("T")[0]}`,
        publishedAt: subDays(now, 100),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 60),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // MiCA COMPLIANCE POLICY
      // ============================================
      {
        title: "Markets in Crypto-Assets (MiCA) Compliance Policy",
        type: "regulatory_compliance",
        category: "Information Security",
        frameworks: ["MiCA"],
        status: "published" as const,
        version: "1.5",
        owner: "Chief Compliance Officer",
        description:
          "Policy ensuring compliance with EU Markets in Crypto-Assets Regulation for crypto-asset service providers.",
        content: `# Markets in Crypto-Assets (MiCA) Compliance Policy

## 1. Purpose

This policy establishes the framework for compliance with Regulation (EU) 2023/1114 (Markets in Crypto-Assets Regulation) governing the issuance and provision of services related to crypto-assets in the European Union.

## 2. Scope

This policy applies to:
- Crypto-asset service provision (CASP activities)
- Asset-referenced tokens (if applicable)
- E-money tokens (if applicable)
- All EU operations and customers

## 3. Authorization Requirements

### 3.1 CASP Authorization
We maintain authorization for the following crypto-asset services:
- Custody and administration of crypto-assets
- Operation of a trading platform
- Exchange of crypto-assets for funds/other crypto-assets
- Execution of orders on behalf of clients
- Reception and transmission of orders
- Providing advice on crypto-assets

### 3.2 Ongoing Requirements
- Minimum capital requirements maintained
- Professional indemnity insurance in place
- Fit and proper management
- Governance arrangements documented

## 4. Conduct of Business Rules

### 4.1 Client Classification
- Retail clients: Full protections apply
- Professional clients: Reduced protections
- Eligible counterparties: Limited rules apply

### 4.2 Information to Clients
- Clear, fair, and not misleading communications
- Risk warnings prominently displayed
- Fee transparency
- Conflicts of interest disclosure

### 4.3 Suitability and Appropriateness
- Assessment before providing advice
- Knowledge and experience evaluation
- Client categorization documentation

## 5. Prudential Requirements

### 5.1 Capital Requirements
- Minimum own funds maintained
- Monthly reporting to competent authority
- Quarterly capital adequacy assessment

### 5.2 Safeguarding Requirements
- Client assets segregated
- Custody arrangements documented
- Third-party custodian due diligence

## 6. Governance and Organization

### 6.1 Management Body
- Good repute requirements
- Collective expertise
- Diversity considerations
- Sufficient time commitment

### 6.2 Internal Controls
- Compliance function
- Risk management function
- Internal audit function
- Business continuity arrangements

## 7. Market Abuse Prevention

### 7.1 Prohibited Behaviors
- Insider dealing
- Unlawful disclosure of inside information
- Market manipulation

### 7.2 Detection and Reporting
- Surveillance systems operational
- Suspicious transaction reporting
- Record-keeping for regulatory inquiry

## 8. Complaints Handling

- Free-of-charge procedures
- Response within 15 business days
- Records maintained for 5 years
- Regular analysis for systemic issues

## 9. Regulatory Reporting

### 9.1 Standard Reporting
- Quarterly activity reports
- Annual compliance reports
- Client asset reports

### 9.2 Event-Driven Reporting
- Material changes to authorization conditions
- Significant incidents
- Threshold breaches

## 10. Record Keeping

All records maintained for minimum 5 years:
- Client agreements
- Transaction records
- Complaints and resolutions
- Regulatory correspondence

**Document Control**
Version: 1.5 | Approved by: Compliance Committee | Regulatory Authority: [NCA]`,
        publishedAt: subDays(now, 150),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 60),
        reviewFrequencyMonths: 6,
      },

      // ============================================
      // DORA ICT RISK MANAGEMENT
      // ============================================
      {
        title: "Digital Operational Resilience (DORA) ICT Risk Policy",
        type: "regulatory_compliance",
        category: "Information Security",
        frameworks: ["DORA", "ISO 27001"],
        status: "published" as const,
        version: "2.0",
        owner: "Chief Information Security Officer",
        description:
          "ICT risk management framework compliant with Digital Operational Resilience Act requirements.",
        content: `# Digital Operational Resilience (DORA) ICT Risk Management Policy

## 1. Purpose

This policy establishes the ICT risk management framework required by Regulation (EU) 2022/2554 (Digital Operational Resilience Act) to ensure digital operational resilience of our financial entity.

## 2. Scope

This policy applies to:
- All ICT systems and services
- Network infrastructure
- Data processing capabilities
- Third-party ICT service providers
- All entities within the corporate group

## 3. ICT Risk Management Framework

### 3.1 Framework Components
- ICT risk identification
- ICT risk protection and prevention
- ICT risk detection
- ICT risk response and recovery
- ICT risk learning and evolving

### 3.2 Framework Governance
- Management body accountability
- ICT risk management function
- Independence from operational functions
- Direct reporting to Board

## 4. ICT Risk Identification

### 4.1 Asset Inventory
- Complete inventory of ICT assets
- Classification by criticality
- Dependency mapping
- Regular updates and verification

### 4.2 Risk Assessment
- Annual comprehensive assessment
- Event-triggered reassessments
- Threat landscape monitoring
- Vulnerability identification

### 4.3 Business Impact Analysis
- Critical function identification
- Recovery time objectives
- Recovery point objectives
- Dependencies documented

## 5. ICT Risk Protection and Prevention

### 5.1 Security Policies
- Access control
- Encryption
- Network security
- Physical security
- Human resources security

### 5.2 ICT Security Awareness
- Training programs
- Phishing simulations
- Security communications
- Role-specific training

### 5.3 Change Management
- Controlled ICT change process
- Testing requirements
- Rollback capabilities
- Post-implementation review

## 6. ICT Risk Detection

### 6.1 Monitoring
- Continuous system monitoring
- Anomaly detection
- Security event correlation
- Performance monitoring

### 6.2 Vulnerability Management
- Regular vulnerability scanning
- Penetration testing
- Threat intelligence integration
- Remediation tracking

## 7. ICT-Related Incident Management

### 7.1 Incident Classification

| Classification | Criteria | Reporting |
|---------------|----------|-----------|
| Major | Affects critical functions, significant impact | Mandatory to NCA |
| Significant | Affects important functions, notable impact | Internal escalation |
| Minor | Limited impact, easily contained | Standard logging |

### 7.2 Reporting Timelines
- Initial notification: 4 hours
- Intermediate report: 72 hours
- Final report: 1 month

### 7.3 Record Keeping
All ICT-related incidents documented with:
- Root cause analysis
- Impact assessment
- Remediation actions
- Lessons learned

## 8. ICT Business Continuity

### 8.1 Business Continuity Plans
- ICT continuity policy
- Response and recovery plans
- Crisis communication plans
- Regular testing and updates

### 8.2 Backup and Recovery
- Backup policies and procedures
- Geographically separated storage
- Recovery testing
- Data integrity verification

## 9. ICT Third-Party Risk

### 9.1 Concentration Risk
- Identification of concentration risks
- Substitutability analysis
- Exit strategy requirements
- Subcontracting chains

### 9.2 Contractual Requirements
- Clear service descriptions
- Security requirements
- Audit rights
- Exit provisions

### 9.3 Oversight
- Ongoing monitoring
- Performance assessment
- Risk reassessment
- Incident coordination

## 10. Digital Operational Resilience Testing

### 10.1 Testing Program
- Vulnerability assessments (annual)
- Network security testing (annual)
- Gap analyses (annual)
- Scenario-based testing (annual)

### 10.2 Threat-Led Penetration Testing (TLPT)
- Every 3 years for critical entities
- Proportionate scope
- Qualified testers
- Remediation verification

## 11. Information Sharing

- Participation in information sharing arrangements
- Threat intelligence sharing
- Incident information exchange
- Best practice collaboration

**Document Control**
Version: 2.0 | Classification: Confidential | NCA Notification: Completed`,
        publishedAt: subDays(now, 90),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 45),
        reviewFrequencyMonths: 6,
      },

      // ============================================
      // ACCEPTABLE USE POLICY
      // ============================================
      {
        title: "Acceptable Use Policy",
        type: "acceptable_use",
        category: "Information Security",
        frameworks: ["ISO 27001", "SOC 2"],
        status: "published" as const,
        version: "3.0",
        owner: "Chief Information Security Officer",
        description:
          "Defines acceptable and prohibited use of company information systems and resources.",
        content: `# Acceptable Use Policy

## 1. Purpose

This policy defines the acceptable use of company information systems, networks, and resources to protect employees, partners, and the organization from illegal or damaging actions.

## 2. Scope

This policy applies to all use of:
- Company computers and devices
- Network resources and internet access
- Email and messaging systems
- Cloud services and applications
- Company data regardless of location

## 3. General Principles

### 3.1 Ownership
All systems, data, and communications on company resources are company property and may be monitored.

### 3.2 No Expectation of Privacy
Users should have no expectation of privacy when using company systems, except as required by law.

### 3.3 Responsibility
Users are responsible for the security of their credentials and the activities performed under their accounts.

## 4. Acceptable Use

### 4.1 Authorized Activities
- Business-related work
- Reasonable personal use that does not interfere with work
- Professional development and training
- Authorized research and testing

### 4.2 Security Requirements
- Strong passwords per password policy
- Multi-factor authentication where required
- Encryption of sensitive data
- Regular security updates
- Immediate reporting of security concerns

## 5. Prohibited Activities

### 5.1 Strictly Prohibited
- Unauthorized access to systems or data
- Sharing credentials or using another's credentials
- Installing unauthorized software
- Connecting unauthorized devices
- Circumventing security controls
- Accessing inappropriate or illegal content
- Harassment, discrimination, or threatening communications
- Unauthorized data exfiltration
- Personal cryptocurrency mining on company resources
- Trading or speculation using company systems without authorization

### 5.2 Network Prohibitions
- Running network scanning or hacking tools without authorization
- Introducing malware
- Denial of service activities
- Network eavesdropping
- Spoofing identities

### 5.3 Data Handling Prohibitions
- Sharing confidential data without authorization
- Storing sensitive data on unauthorized systems
- Using personal cloud storage for company data
- Printing confidential documents unnecessarily
- Failing to secure physical documents

## 6. Email and Communications

### 6.1 Professional Standards
- Professional tone and content
- Accurate representation
- Appropriate distribution lists
- Clear subject lines

### 6.2 Prohibited Communications
- Spam or chain letters
- Solicitation
- Political or religious campaigning
- False or misleading representations

## 7. Remote Work and BYOD

### 7.1 Security Requirements
- VPN required for remote access
- Device encryption required
- Antivirus/endpoint protection required
- Screen lock enabled

### 7.2 Public Locations
- No sensitive data on public displays
- No verbal discussions of confidential matters
- Secure physical surroundings

## 8. Social Media

- No disclosure of confidential information
- Clear distinction between personal and company views
- No impersonation of company positions
- Compliance with social media policy

## 9. Monitoring and Enforcement

### 9.1 Monitoring
Company may monitor all use of company systems including:
- Internet usage
- Email communications
- File access
- System activity

### 9.2 Violations
Violations may result in:
- Verbal or written warning
- Access restrictions
- Termination of employment
- Civil or criminal prosecution

## 10. Reporting Concerns

Report policy violations or security concerns to:
- Immediate supervisor
- Information Security team
- Anonymous ethics hotline

**Document Control**
Version: 3.0 | Classification: Internal | Acknowledgment Required: Yes`,
        publishedAt: subDays(now, 200),
        nextReviewDate: addMonths(now, 9),
        lastReviewedAt: subDays(now, 30),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // CRYPTOGRAPHIC KEY MANAGEMENT (Blockchain-specific)
      // ============================================
      {
        title: "Cryptographic Key Management Policy",
        type: "key_management",
        category: "Information Security",
        frameworks: ["ISO 27001", "SOC 2", "MiCA"],
        status: "published" as const,
        version: "2.5",
        owner: "Chief Information Security Officer",
        description:
          "Governs the generation, storage, use, and destruction of cryptographic keys including blockchain private keys.",
        content: `# Cryptographic Key Management Policy

## 1. Purpose

This policy establishes requirements for the secure management of cryptographic keys throughout their lifecycle, with specific focus on blockchain private keys and cryptocurrency custody.

## 2. Scope

This policy applies to:
- All cryptographic keys used in operations
- Blockchain private keys
- TLS/SSL certificates
- Encryption keys (at-rest and in-transit)
- Code signing keys
- API keys and secrets

## 3. Key Classifications

### 3.1 Classification Levels

| Level | Key Type | Protection Requirements |
|-------|----------|------------------------|
| Critical | Blockchain private keys, master keys | HSM, multi-sig, cold storage |
| High | Encryption keys, signing keys | HSM or secure enclave |
| Medium | TLS certificates, session keys | Encrypted storage |
| Standard | API keys, tokens | Secrets management |

## 4. Key Generation

### 4.1 Requirements
- Cryptographically secure random number generation (CSPRNG)
- Minimum key lengths per algorithm:
  - RSA: 4096 bits
  - ECDSA: 256 bits (secp256k1 for blockchain)
  - AES: 256 bits
- Generated within HSM for Critical and High classification

### 4.2 Blockchain Key Generation
- Generated in air-gapped environment for cold storage
- BIP-39 mnemonic seed phrases for recovery
- Multiple independent verifiers for generation ceremony

## 5. Key Storage

### 5.1 Hardware Security Modules (HSM)
- FIPS 140-2 Level 3 or higher
- Dual control for access
- Tamper-evident and tamper-resistant

### 5.2 Cold Storage
- Air-gapped systems for majority of crypto holdings
- Geographic distribution (minimum 3 locations)
- Physical security controls

### 5.3 Hot Wallets
- Limited to operational amounts only
- Maximum holding limits enforced
- Multi-signature requirements

### 5.4 Secrets Management
- Centralized secrets management platform
- Encryption at rest
- Access logging
- Rotation automation

## 6. Key Usage

### 6.1 Access Controls
- Role-based access
- Dual control for critical operations
- Just-in-time access where possible
- Full audit logging

### 6.2 Multi-Signature Requirements

| Transaction Value | Required Signatures | Time Delay |
|------------------|--------------------| -----------|
| < $10,000 | 2 of 3 | None |
| $10,000 - $100,000 | 3 of 5 | 1 hour |
| $100,000 - $1M | 4 of 6 | 4 hours |
| > $1M | 5 of 7 | 24 hours |

### 6.3 Prohibited Practices
- Single key control for significant amounts
- Key storage on general-purpose computers
- Transmission of keys via email or chat
- Screen capture of keys or seeds

## 7. Key Rotation

### 7.1 Rotation Schedule

| Key Type | Rotation Frequency |
|----------|-------------------|
| TLS certificates | Annually |
| API keys | 90 days |
| Encryption keys | Annually |
| Signing keys | Per major release |
| Master keys | As needed with ceremony |

### 7.2 Blockchain Key Rotation
- Address rotation for privacy
- Multi-sig key replacement procedures
- Emergency rotation procedures documented

## 8. Key Backup and Recovery

### 8.1 Backup Requirements
- Encrypted backups
- Geographic distribution
- Shamir's Secret Sharing for critical keys
- Regular recovery testing

### 8.2 Seed Phrase Management
- Metal backup storage
- Multiple copies in secure locations
- Access requires multiple key holders
- Annual verification

## 9. Key Destruction

### 9.1 Secure Destruction
- Cryptographic erasure
- HSM zeroization procedures
- Physical destruction documentation
- Multi-party verification

### 9.2 Destruction Triggers
- Key compromise
- Personnel departure
- System decommissioning
- Scheduled rotation

## 10. Incident Response

### 10.1 Key Compromise Response
1. Immediate containment (stop key usage)
2. Asset protection (move funds)
3. Investigation and root cause
4. Key replacement
5. Notification if required

**Document Control**
Version: 2.5 | Classification: Confidential | HSM Vendor: [Vendor Name]`,
        publishedAt: subDays(now, 120),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 45),
        reviewFrequencyMonths: 6,
      },

      // ============================================
      // AML/KYC POLICY
      // ============================================
      {
        title: "Anti-Money Laundering and Know Your Customer Policy",
        type: "aml_kyc",
        category: "Privacy Policy",
        frameworks: ["MiCA", "FATF"],
        status: "published" as const,
        version: "4.0",
        owner: "Chief Compliance Officer",
        description: "Comprehensive AML/KYC program for crypto-asset service provider operations.",
        content: `# Anti-Money Laundering and Know Your Customer Policy

## 1. Purpose

This policy establishes our framework for preventing money laundering, terrorist financing, and other financial crimes in accordance with applicable regulations and international standards.

## 2. Regulatory Framework

Compliance with:
- EU Anti-Money Laundering Directives (AMLD)
- Markets in Crypto-Assets Regulation (MiCA)
- Financial Action Task Force (FATF) Recommendations
- Travel Rule requirements
- Jurisdictional AML regulations

## 3. Risk-Based Approach

### 3.1 Risk Assessment
Annual enterprise-wide risk assessment covering:
- Customer risk
- Product/service risk
- Geographic risk
- Channel/delivery risk
- Transaction risk

### 3.2 Risk Categories

| Risk Level | Due Diligence | Monitoring |
|------------|--------------|------------|
| Low | Simplified | Standard |
| Standard | Customer Due Diligence | Enhanced |
| High | Enhanced Due Diligence | Continuous |
| Prohibited | No business | N/A |

## 4. Customer Due Diligence (CDD)

### 4.1 Standard CDD Requirements
- Full legal name
- Date of birth
- Residential address
- Government-issued photo ID
- Proof of address
- Wallet address verification

### 4.2 Enhanced Due Diligence (EDD)
Required for:
- High-risk jurisdictions
- Politically Exposed Persons (PEPs)
- High-value transactions
- Unusual transaction patterns
- Privacy coins or mixing services

EDD measures include:
- Source of funds verification
- Source of wealth documentation
- Senior management approval
- Enhanced monitoring

### 4.3 Corporate Customers
Additional requirements:
- Corporate registration documents
- Ownership structure (25% threshold)
- Ultimate Beneficial Owner identification
- Director identification
- Operating license verification

## 5. Customer Identification and Verification

### 5.1 Verification Methods
- Document verification (AI-assisted)
- Biometric verification
- Database checks
- Blockchain analytics
- Sanctions screening

### 5.2 Ongoing Verification
- Periodic review based on risk
- Trigger-based reviews
- Updated documentation requests
- Re-verification requirements

## 6. Transaction Monitoring

### 6.1 Automated Monitoring
- Real-time transaction screening
- Pattern detection algorithms
- Threshold-based alerts
- Blockchain analytics integration

### 6.2 Red Flags
- Transactions inconsistent with customer profile
- Structuring to avoid thresholds
- Rapid movement of funds
- Privacy-enhancing techniques
- High-risk jurisdiction exposure
- Sanctioned wallet interactions

## 7. Travel Rule Compliance

### 7.1 Information Requirements
For transfers ≥ €1,000:
- Originator: name, account, address/ID
- Beneficiary: name, account

### 7.2 VASP Verification
- Counterparty VASP identification
- Regulatory status verification
- Information exchange protocols

## 8. Sanctions Compliance

### 8.1 Screening
- All customers against sanctions lists
- All transactions for sanctioned parties
- Real-time blockchain screening

### 8.2 Prohibited Lists
- OFAC SDN List
- EU Consolidated List
- UN Security Council Lists
- National sanctions lists

## 9. Suspicious Activity Reporting

### 9.1 Internal Reporting
- Immediate escalation to MLRO
- Documentation of suspicion
- Preservation of evidence

### 9.2 External Reporting
- SAR/STR filing within legal timelines
- No tipping off
- Record retention

## 10. Training and Awareness

- Initial AML training for all staff
- Annual refresher training
- Role-specific training
- Emerging typologies updates

## 11. Record Keeping

All records retained for minimum 5 years:
- Customer identification records
- Transaction records
- Correspondence
- Internal reports
- Training records

**Document Control**
Version: 4.0 | MLRO: [Name] | Last Regulatory Exam: [Date]`,
        publishedAt: subDays(now, 60),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 30),
        reviewFrequencyMonths: 6,
      },

      // ============================================
      // SMART CONTRACT SECURITY POLICY
      // ============================================
      {
        title: "Smart Contract Security and Audit Policy",
        type: "smart_contract_security",
        category: "Information Security",
        frameworks: ["ISO 27001", "SOC 2"],
        status: "published" as const,
        version: "1.5",
        owner: "Chief Technology Officer",
        description:
          "Requirements for secure development, testing, and deployment of smart contracts.",
        content: `# Smart Contract Security and Audit Policy

## 1. Purpose

This policy establishes requirements for the secure development, auditing, and deployment of smart contracts to protect assets and maintain operational integrity.

## 2. Scope

This policy applies to:
- All smart contracts developed internally
- Third-party smart contracts integrated into our platform
- Upgradeable contract systems
- DeFi protocol interactions

## 3. Development Standards

### 3.1 Secure Coding Practices
- Follow established patterns (OpenZeppelin, etc.)
- Avoid known vulnerability patterns
- Explicit visibility modifiers
- Safe math operations
- Reentrancy guards
- Access control implementation

### 3.2 Code Review Requirements
- Peer review for all changes
- Security-focused code review checklist
- Documented review approval

### 3.3 Version Control
- All contracts in version control
- Branch protection rules
- Signed commits required
- Change documentation

## 4. Testing Requirements

### 4.1 Unit Testing
- Minimum 90% code coverage
- Edge case testing
- Failure mode testing
- Gas optimization verification

### 4.2 Integration Testing
- Multi-contract interaction testing
- Cross-chain testing where applicable
- Oracle failure scenarios
- Upgrade procedure testing

### 4.3 Testnet Deployment
- Required before mainnet
- Realistic conditions testing
- Public testnet preferred
- Minimum 1-week observation

## 5. Security Audit Requirements

### 5.1 Mandatory Audits
All contracts handling user funds require:
- External security audit
- Audit by approved auditor
- Findings resolution
- Public audit report

### 5.2 Approved Auditors
Audits must be performed by:
- Trail of Bits
- OpenZeppelin
- Consensys Diligence
- CertiK
- Halborn
- Other Board-approved auditors

### 5.3 Audit Scope
- Static analysis
- Manual review
- Economic attack analysis
- Governance review
- Upgrade mechanism review

### 5.4 Findings Resolution
| Severity | Resolution Timeline |
|----------|---------------------|
| Critical | Before deployment |
| High | Before deployment |
| Medium | 30 days or mitigate |
| Low | 90 days |
| Informational | Discretionary |

## 6. Deployment Procedures

### 6.1 Deployment Checklist
- Audit complete and findings resolved
- Multi-sig deployment transactions
- Deployment verification
- Contract verification on block explorer
- Emergency contacts established

### 6.2 Post-Deployment
- Monitoring established
- Incident response ready
- Bug bounty active
- Documentation published

## 7. Upgrade Management

### 7.1 Upgradeable Contracts
- Transparent proxy pattern preferred
- Upgrade delay mechanism (timelock)
- Multi-sig upgrade authority
- Upgrade testing procedures

### 7.2 Upgrade Governance
- Proposal documentation
- Community notification
- Timelock period respected
- Rollback plan documented

## 8. Bug Bounty Program

### 8.1 Scope
- All deployed smart contracts
- Clear rules of engagement
- Coordinated disclosure

### 8.2 Rewards
| Severity | Reward Range |
|----------|--------------|
| Critical | $50,000 - $500,000 |
| High | $10,000 - $50,000 |
| Medium | $2,500 - $10,000 |
| Low | $500 - $2,500 |

## 9. Incident Response

### 9.1 Contract Exploits
- Immediate pause if possible
- Asset protection priority
- Root cause analysis
- Community communication
- Remediation plan

### 9.2 Emergency Procedures
- Emergency contacts maintained
- War room procedures
- White hat coordination

## 10. Third-Party Contracts

### 10.1 Integration Requirements
- Audit verification
- Risk assessment
- Monitoring integration
- Insurance consideration

**Document Control**
Version: 1.5 | Classification: Internal | Bug Bounty Platform: [Platform]`,
        publishedAt: subDays(now, 90),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 45),
        reviewFrequencyMonths: 6,
      },

      // ============================================
      // DATA BREACH RESPONSE (GDPR Specific)
      // ============================================
      {
        title: "Personal Data Breach Response Procedure",
        type: "breach_response",
        category: "Incident Response",
        frameworks: ["GDPR", "DORA"],
        status: "published" as const,
        version: "2.0",
        owner: "Data Protection Officer",
        description:
          "Procedures for detecting, responding to, and reporting personal data breaches under GDPR.",
        content: `# Personal Data Breach Response Procedure

## 1. Purpose

This procedure establishes the requirements for responding to personal data breaches in compliance with GDPR Article 33 and 34, and DORA incident reporting requirements.

## 2. Definition

A personal data breach is a security incident leading to:
- Accidental or unlawful destruction
- Loss or alteration
- Unauthorized disclosure
- Unauthorized access

to personal data transmitted, stored, or otherwise processed.

## 3. Breach Detection

### 3.1 Detection Sources
- Security monitoring alerts
- Employee reports
- Customer complaints
- Third-party notifications
- Regulatory inquiry
- Media reports

### 3.2 Recognition Training
All staff trained to recognize potential breaches including:
- Unusual system behavior
- Unauthorized access attempts
- Missing data or equipment
- Suspicious communications

## 4. Initial Response

### 4.1 Immediate Actions (0-4 hours)
1. Confirm breach occurrence
2. Contain the breach if possible
3. Preserve evidence
4. Notify incident response team
5. Document timeline and actions

### 4.2 Escalation Path
- Security team → CISO → DPO → Legal → Executive team → Board

## 5. Risk Assessment

### 5.1 Assessment Factors
- Nature of personal data affected
- Volume of data subjects
- Categories of data (special categories higher risk)
- Ease of identification of individuals
- Severity of consequences for individuals
- Special characteristics of data subjects (children, vulnerable)

### 5.2 Risk Classification

| Risk Level | Criteria | Actions Required |
|------------|----------|------------------|
| High | Likely to result in high risk to rights and freedoms | Notify authority + individuals |
| Medium | Likely to result in risk to rights and freedoms | Notify authority |
| Low | Unlikely to result in risk | Document only |

## 6. Regulatory Notification

### 6.1 GDPR Requirements (Article 33)
**Timeline**: 72 hours from awareness

**Content Requirements**:
- Nature of breach
- Categories and number of data subjects
- Categories and number of records
- DPO contact details
- Likely consequences
- Measures taken or proposed

### 6.2 DORA Requirements
**Major ICT Incident Timeline**:
- Initial notification: 4 hours
- Intermediate report: 72 hours
- Final report: 1 month

## 7. Data Subject Notification

### 7.1 When Required (Article 34)
High-risk breaches require notification unless:
- Encryption rendered data unintelligible
- Subsequent measures eliminated high risk
- Disproportionate effort (then public communication)

### 7.2 Content Requirements
- Plain language description
- DPO contact details
- Likely consequences
- Measures taken
- Recommendations for individuals

### 7.3 Timing
"Without undue delay" - typically within 72 hours of determining notification required

## 8. Communication Templates

### 8.1 Pre-Approved Templates
- Regulatory notification forms
- Data subject notification letters
- Press statements
- Internal communications

### 8.2 Approval Process
All external communications require:
- Legal review
- DPO approval
- Executive sign-off for high-risk

## 9. Documentation Requirements

### 9.1 Breach Register
All breaches documented with:
- Description and facts
- Effects and consequences
- Remedial actions taken
- Notification decisions and rationale

### 9.2 Retention
Breach documentation retained for 6 years minimum.

## 10. Post-Breach Activities

### 10.1 Lessons Learned
- Root cause analysis
- Control gap identification
- Process improvements
- Training updates

### 10.2 Preventive Measures
- Technical controls enhancement
- Policy updates
- Additional monitoring
- Supplier requirements

## 11. Third-Party Breaches

### 11.1 Processor Obligations
Processors must notify without undue delay after becoming aware.

### 11.2 Controller Response
- Verify breach details
- Assess impact on our processing
- Determine notification requirements
- Coordinate response

**Document Control**
Version: 2.0 | Classification: Confidential | Lead Supervisory Authority: [Authority]`,
        publishedAt: subDays(now, 45),
        nextReviewDate: addMonths(now, 12),
        lastReviewedAt: subDays(now, 45),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // VENDOR SECURITY ASSESSMENT (Draft)
      // ============================================
      {
        title: "Vendor Security Assessment Standard",
        type: "vendor_assessment",
        category: "Third Party Management",
        frameworks: ["SOC 2", "ISO 27001", "DORA"],
        status: "under_review" as const,
        version: "1.0-draft",
        owner: "Chief Risk Officer",
        description:
          "Standard methodology for assessing and monitoring third-party vendor security posture.",
        content: `# Vendor Security Assessment Standard

## 1. Purpose

This standard defines the methodology for assessing the security posture of third-party vendors prior to engagement and on an ongoing basis.

## 2. Scope

Applies to all third-party vendors who:
- Access company systems or data
- Process, store, or transmit company data
- Provide critical services
- Have network connectivity to our infrastructure

## 3. Assessment Framework

### 3.1 Assessment Domains
1. Governance and Risk Management
2. Access Control and Identity Management
3. Data Protection and Privacy
4. Network Security
5. Application Security
6. Incident Response
7. Business Continuity
8. Compliance and Audit

### 3.2 Assessment Methods
- Security questionnaire (standardized)
- Document review (policies, certifications)
- Technical assessment (where applicable)
- On-site assessment (for critical vendors)

## 4. Questionnaire Categories

### 4.1 Core Security Questions
[UNDER DEVELOPMENT - To be expanded with specific questions covering each domain]

### 4.2 Blockchain/Crypto-Specific Questions
- Smart contract security practices
- Key management procedures
- Wallet security controls
- DeFi protocol risk management

## 5. Scoring Methodology

### 5.1 Risk Scoring
[DRAFT - Scoring methodology to be finalized]
- Each domain scored 1-5
- Weighted based on vendor criticality
- Minimum threshold scores required

### 5.2 Remediation Requirements
[DRAFT - To be defined]

## 6. Reassessment Schedule

[DRAFT - To align with Third-Party Risk Management Policy]

## 7. Document Status

**STATUS: UNDER REVIEW**

This document is in draft form and pending:
- Legal review
- Security team validation
- Risk Committee approval

**Document Control**
Version: 1.0-draft | Status: Under Review | Target Approval: ${addMonths(now, 1).toISOString().split("T")[0]}`,
        nextReviewDate: addMonths(now, 1),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // EMPLOYEE DATA PROTECTION (Draft)
      // ============================================
      {
        title: "Employee Data Protection Policy",
        type: "employee_privacy",
        category: "Data Protection",
        frameworks: ["GDPR"],
        status: "draft" as const,
        version: "0.9",
        owner: "Human Resources Director",
        description:
          "Policy governing the collection, processing, and protection of employee personal data.",
        content: `# Employee Data Protection Policy

## 1. Purpose

This policy establishes the framework for protecting employee personal data in accordance with GDPR and applicable employment laws.

## 2. Scope

This policy applies to personal data of:
- Employees
- Contractors
- Job applicants
- Former employees

## 3. Legal Basis for Processing

### 3.1 Employment Relationship
- Contract performance (employment contract)
- Legal obligations (tax, social security)
- Legitimate interests (business operations)

### 3.2 Special Categories
Processing of special category data (health, biometrics) limited to:
- Employment law obligations
- Vital interests
- Explicit consent where required

## 4. Data Categories Collected

### 4.1 Recruitment
- Contact information
- CV and qualifications
- Interview assessments
- Background check results (with consent)

### 4.2 Employment
- Identity information
- Contract details
- Payroll and benefits data
- Performance records
- Training records
- System access logs

### 4.3 Health and Safety
- Occupational health records
- Accident records
- Reasonable adjustments

## 5. Employee Rights

[DRAFT - To be aligned with employee handbook]

Employees have the right to:
- Access their personal data
- Rectification of inaccurate data
- Erasure (subject to retention requirements)
- Data portability
- Object to processing
- Not be subject to automated decisions

## 6. Monitoring

[DRAFT - Legal review required]

### 6.1 Permitted Monitoring
- System access logging
- Email and internet monitoring (with notice)
- CCTV in workplace areas

### 6.2 Restrictions
- No monitoring of personal communications
- No covert monitoring without legal basis
- Proportionality required

## 7. International Transfers

[DRAFT - To address remote workers and global HR systems]

## 8. Retention

| Data Type | Retention Period |
|-----------|------------------|
| Recruitment (unsuccessful) | 6 months |
| Employment records | 7 years post-employment |
| Payroll records | 7 years |
| Health records | 40 years |

## 9. Security Measures

[DRAFT - To align with Information Security Policy]

## 10. Implementation Status

**STATUS: DRAFT**

Pending:
- HR Director review
- Legal review
- Works council consultation (where applicable)
- DPO approval
- Employee communication plan

**Document Control**
Version: 0.9 | Status: Draft | Target Completion: ${addMonths(now, 2).toISOString().split("T")[0]}`,
        nextReviewDate: addMonths(now, 2),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // SOC 2 TRUST SERVICES CRITERIA POLICY
      // ============================================
      {
        title: "SOC 2 Trust Services Criteria Compliance Policy",
        type: "soc2_compliance",
        category: "Information Security",
        frameworks: ["SOC 2"],
        status: "published" as const,
        version: "2.0",
        owner: "Chief Information Security Officer",
        description: "Policy mapping organizational controls to SOC 2 Trust Services Criteria.",
        content: `# SOC 2 Trust Services Criteria Compliance Policy

## 1. Purpose

This policy establishes our commitment to maintaining a control environment that meets the AICPA Trust Services Criteria for Security, Availability, Processing Integrity, Confidentiality, and Privacy.

## 2. Scope

This policy applies to systems and processes within the SOC 2 audit boundary, specifically:
- Customer-facing platform
- Core infrastructure
- Supporting systems
- Third-party integrations

## 3. Trust Services Criteria

### 3.1 Security (Common Criteria)
The system is protected against unauthorized access (both physical and logical).

**Key Controls**:
- Logical access controls
- Multi-factor authentication
- Network security
- Encryption
- Change management
- Incident response

### 3.2 Availability
The system is available for operation and use as committed or agreed.

**Key Controls**:
- System monitoring
- Capacity planning
- Backup and recovery
- Business continuity planning
- Disaster recovery testing

### 3.3 Processing Integrity
System processing is complete, valid, accurate, timely, and authorized.

**Key Controls**:
- Input validation
- Processing verification
- Output reconciliation
- Error handling
- Quality assurance

### 3.4 Confidentiality
Information designated as confidential is protected as committed or agreed.

**Key Controls**:
- Data classification
- Access restrictions
- Encryption
- Secure disposal
- Third-party agreements

### 3.5 Privacy
Personal information is collected, used, retained, disclosed, and disposed of in conformity with commitments.

**Key Controls**:
- Privacy notice
- Consent management
- Data subject rights
- Retention management
- Privacy impact assessments

## 4. Control Environment

### 4.1 Governance
- Board oversight of security
- Security steering committee
- Clear roles and responsibilities
- Documented policies and procedures

### 4.2 Risk Assessment
- Annual risk assessments
- Continuous monitoring
- Risk treatment decisions
- Residual risk acceptance

### 4.3 Monitoring
- Continuous control monitoring
- Internal audit program
- External penetration testing
- Vulnerability management

## 5. Control Documentation

### 5.1 Policy Hierarchy
- Policies (Board-approved)
- Standards (CISO-approved)
- Procedures (Department-approved)
- Guidelines (Team-level)

### 5.2 Evidence Requirements
- Control operation evidence
- Exception documentation
- Remediation tracking
- Audit trail maintenance

## 6. Audit Preparation

### 6.1 Annual Activities
- Control effectiveness testing
- Gap analysis
- Remediation planning
- Evidence collection preparation

### 6.2 Audit Support
- Point of contact assigned
- Evidence request response SLA
- Walkthrough coordination
- Finding remediation

## 7. Complementary User Entity Controls (CUECs)

Customers are responsible for:
- User account management within their scope
- Data classification decisions
- Security awareness for their users
- Compliance with acceptable use

## 8. Subservice Organizations

### 8.1 Critical Subservice Organizations
- [Cloud Provider] - Infrastructure hosting
- [Other providers as applicable]

### 8.2 Monitoring
- Annual SOC report review
- Bridge letter for report gaps
- Complementary control implementation

**Document Control**
Version: 2.0 | Classification: Internal | Audit Period: [Current Year]`,
        publishedAt: subDays(now, 30),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 30),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // HIPAA NOTICE OF PRIVACY PRACTICES
      // ============================================
      {
        title: "Notice of Privacy Practices",
        type: "hipaa_npp",
        category: "Healthcare Compliance",
        frameworks: ["HIPAA"],
        status: "published" as const,
        version: "2.1",
        owner: "Privacy Officer",
        description:
          "Notice of Privacy Practices describing how medical information about individuals may be used and disclosed, as required by 45 CFR 164.520.",
        content: `# Notice of Privacy Practices

## THIS NOTICE DESCRIBES HOW MEDICAL INFORMATION ABOUT YOU MAY BE USED AND DISCLOSED AND HOW YOU CAN GET ACCESS TO THIS INFORMATION. PLEASE REVIEW IT CAREFULLY.

**Effective Date**: March 2026

## 1. Our Commitment to Your Privacy

${"{"}"COMPANY_NAME"${"}"} ("we," "us," or "our") is committed to protecting the privacy of your protected health information (PHI). This Notice of Privacy Practices describes how we may use and disclose your PHI and your rights regarding that information.

We are required by the Health Insurance Portability and Accountability Act of 1996 (HIPAA) and applicable state laws to:
- Maintain the privacy of your PHI
- Provide you with this notice of our legal duties and privacy practices
- Abide by the terms of this notice currently in effect

## 2. How We May Use and Disclose Your PHI

### 2.1 Treatment, Payment, and Health Care Operations

We may use and disclose your PHI for the following purposes without your written authorization:

**Treatment**: To provide, coordinate, or manage your health care and related services. This includes consultations between health care providers regarding your care and referrals from one provider to another.

**Payment**: To obtain payment for health care services, including billing and collection activities, claims management, health plan determinations of eligibility and coverage, and utilization review activities.

**Health Care Operations**: For our internal operations, including quality assessment and improvement, outcomes evaluation, protocol development, training programs, licensing, and business planning.

### 2.2 Uses and Disclosures Requiring Your Authorization

We will obtain your written authorization before using or disclosing your PHI for purposes not described in this notice, including:
- Most uses of psychotherapy notes
- Uses and disclosures for marketing purposes
- Disclosures that constitute a sale of PHI
- Other uses and disclosures not described in this notice

You may revoke your authorization at any time by submitting a written revocation to our Privacy Officer.

### 2.3 Uses and Disclosures Without Authorization

We may use or disclose your PHI without your authorization in certain circumstances as permitted or required by law, including:
- **Required by Law**: When federal, state, or local law requires the disclosure
- **Public Health**: For public health activities and reporting
- **Abuse or Neglect**: To report suspected abuse, neglect, or domestic violence
- **Health Oversight**: For audits, investigations, inspections, and licensure
- **Judicial Proceedings**: In response to a court order or subpoena
- **Law Enforcement**: For law enforcement purposes as permitted by law
- **Serious Threats**: To prevent or lessen a serious and imminent threat to health or safety
- **Workers Compensation**: For workers compensation claims
- **Organ Donation**: To organ procurement organizations
- **Coroners and Funeral Directors**: For identification, cause of death, and funeral arrangements

## 3. Your Rights Regarding Your PHI

### 3.1 Right to Access (45 CFR 164.524)
You have the right to inspect and obtain a copy of your PHI maintained in our designated record sets. We will respond to your request within 30 days. Reasonable, cost-based fees may apply for copies.

### 3.2 Right to Amend (45 CFR 164.526)
You have the right to request that we amend your PHI if you believe it is incorrect or incomplete. We will respond within 60 days and may deny the request under certain circumstances.

### 3.3 Right to Accounting of Disclosures (45 CFR 164.528)
You have the right to receive an accounting of certain disclosures of your PHI made in the six years prior to your request.

### 3.4 Right to Request Restrictions (45 CFR 164.522)
You have the right to request restrictions on certain uses and disclosures of your PHI. We are not required to agree to your request, except for disclosures to health plans for services you paid in full out of pocket.

### 3.5 Right to Confidential Communications (45 CFR 164.522)
You have the right to request that we communicate with you about your PHI in a certain way or at a certain location.

### 3.6 Right to Breach Notification
You have the right to be notified if a breach of your unsecured PHI occurs, in accordance with 45 CFR Part 164, Subpart D.

## 4. Our Responsibilities

We are required to:
- Maintain the privacy and security of your PHI
- Notify you promptly if a breach occurs that may have compromised your PHI
- Follow the duties and privacy practices described in this notice
- Not use or disclose your PHI in ways other than described here without your written permission

## 5. Changes to This Notice

We reserve the right to change this notice and make the new provisions effective for all PHI we maintain. If we make a material change to this notice, we will post the revised notice on our website and make it available upon request.

## 6. Complaints

If you believe your privacy rights have been violated, you may file a complaint with:

**Our Privacy Officer**: [Contact information on file]

**U.S. Department of Health and Human Services, Office for Civil Rights**:
https://www.hhs.gov/hipaa/filing-a-complaint/index.html

We will not retaliate against you for filing a complaint.

**Document Control**
Version: 2.1 | Classification: Public | CFR Reference: 45 CFR 164.520`,
        publishedAt: subDays(now, 45),
        nextReviewDate: addMonths(now, 9),
        lastReviewedAt: subDays(now, 45),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // HIPAA SECURITY POLICIES AND PROCEDURES
      // ============================================
      {
        title: "HIPAA Security Policies and Procedures",
        type: "hipaa_security",
        category: "Healthcare Compliance",
        frameworks: ["HIPAA"],
        status: "published" as const,
        version: "3.0",
        owner: "Security Officer",
        description:
          "Comprehensive security policies implementing the administrative, physical, and technical safeguards required by the HIPAA Security Rule (45 CFR Part 164, Subpart C).",
        content: `# HIPAA Security Policies and Procedures

## 1. Purpose and Authority

This document establishes the security policies and procedures required to protect the confidentiality, integrity, and availability of electronic protected health information (ePHI) in compliance with the HIPAA Security Rule (45 CFR Part 164, Subpart C).

The Security Officer is designated as the individual responsible for the development and implementation of these policies per 45 CFR 164.308(a)(2).

## 2. Scope

These policies apply to all:
- Electronic systems that create, receive, maintain, or transmit ePHI
- Workforce members with access to ePHI (employees, contractors, volunteers, trainees)
- Business associates and their subcontractors
- Physical facilities housing ePHI systems

## 3. Administrative Safeguards (164.308)

### 3.1 Security Management Process - 164.308(a)(1)
- **Risk Analysis**: Conduct comprehensive risk analysis annually and upon significant system changes. Identify threats, vulnerabilities, and the likelihood and impact of potential risks to ePHI.
- **Risk Management**: Implement security measures to reduce identified risks to a reasonable and appropriate level.
- **Sanction Policy**: Apply appropriate sanctions against workforce members who violate security policies per the Workforce Training and Sanctions Policy.
- **Information System Activity Review**: Regularly review records of information system activity (audit logs, access reports, security incident tracking reports).

### 3.2 Workforce Security - 164.308(a)(3)
- Authorization and/or supervision of workforce members who access ePHI
- Clearance procedures for granting ePHI access based on role requirements
- Termination procedures ensuring immediate revocation of access upon separation (within 24 hours)

### 3.3 Information Access Management - 164.308(a)(4)
- Access authorization based on the principle of least privilege
- Role-based access control (RBAC) aligned with job functions
- Quarterly access reviews to verify appropriateness of access levels
- Access modification procedures upon role changes

### 3.4 Security Awareness and Training - 164.308(a)(5)
- Periodic security reminders (monthly communications)
- Protection from malicious software training
- Log-in monitoring and reporting procedures
- Password management best practices
- Annual comprehensive security training for all workforce members

### 3.5 Security Incident Procedures - 164.308(a)(6)
- Incident identification, reporting, and response procedures
- Incident severity classification
- Containment, eradication, and recovery procedures
- Documentation and lessons learned
- Breach notification integration per Subpart D

### 3.6 Contingency Plan - 164.308(a)(7)
- Data backup plan (daily incremental, weekly full, encrypted off-site)
- Disaster recovery plan with defined RTO and RPO
- Emergency mode operation plan
- Annual testing and revision
- Applications and data criticality analysis

### 3.7 Evaluation - 164.308(a)(8)
- Annual technical and non-technical evaluation
- Assessment of environmental and operational changes
- Internal audit program aligned with HIPAA requirements
- Remediation tracking for identified deficiencies

### 3.8 Business Associate Contracts - 164.308(b)
- Satisfactory assurances from all business associates
- Written agreements per 164.504(e)
- Annual BAA review and renewal process
- BA compliance monitoring

## 4. Physical Safeguards (164.310)

### 4.1 Facility Access Controls - 164.310(a)
- Contingency operations procedures for facility access during emergencies
- Facility security plan
- Access control and validation procedures
- Maintenance records for physical security components

### 4.2 Workstation Use - 164.310(b)
- Approved workstation configurations
- Screen lock requirements (5 minutes of inactivity)
- Clean desk policy for PHI
- Remote work security requirements

### 4.3 Workstation Security - 164.310(c)
- Physical safeguards restricting access to workstations with ePHI
- Cable locks, locked offices, badge access
- Visitor escort requirements in ePHI areas

### 4.4 Device and Media Controls - 164.310(d)
- Disposal procedures (NIST 800-88 media sanitization)
- Media re-use procedures
- Accountability tracking for hardware and media
- Data backup and storage for devices being moved

## 5. Technical Safeguards (164.312)

### 5.1 Access Control - 164.312(a)
- Unique user identification (individual accounts only, no shared credentials)
- Emergency access procedure (break-glass with post-access audit)
- Automatic logoff (15 minutes for standard, 5 minutes for high-sensitivity systems)
- Encryption and decryption (AES-256 for data at rest, TLS 1.2+ for data in transit)

### 5.2 Audit Controls - 164.312(b)
- Hardware, software, and procedural audit mechanisms
- Audit log content requirements (who, what, when, where, outcome)
- Log retention (minimum 6 years)
- Automated log monitoring and alerting

### 5.3 Integrity - 164.312(c)
- Mechanism to authenticate ePHI (checksums, digital signatures)
- Integrity verification procedures
- Change detection capabilities

### 5.4 Person or Entity Authentication - 164.312(d)
- Multi-factor authentication for remote access and privileged accounts
- Approved authentication methods
- Authentication failure handling and lockout

### 5.5 Transmission Security - 164.312(e)
- Integrity controls for data in transit
- Encryption requirements (TLS 1.2+ minimum, TLS 1.3 preferred)
- VPN requirements for remote access
- Secure email and messaging for PHI

## 6. Implementation Specification Tracking

All required and addressable implementation specifications are documented in the HIPAA Implementation Specification Matrix. For addressable specifications, the organization has documented:
- The rationale for each implementation decision
- Alternative measures implemented where the specification is not reasonable or appropriate
- Annual review of all addressable specification decisions

## 7. Policy Maintenance

- Review cycle: Annual (minimum) per 164.316(b)(2)(iii)
- Retention: 6 years from date of creation or last effective date per 164.316(b)(2)(i)
- Availability: Accessible to all persons responsible for implementation per 164.316(b)(2)(ii)

**Document Control**
Version: 3.0 | Classification: Internal | CFR Reference: 45 CFR 164.308-164.316`,
        publishedAt: subDays(now, 60),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 60),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // HIPAA BREACH NOTIFICATION PROCEDURES
      // ============================================
      {
        title: "HIPAA Breach Notification Procedures",
        type: "hipaa_breach",
        category: "Healthcare Compliance",
        frameworks: ["HIPAA"],
        status: "published" as const,
        version: "1.4",
        owner: "Privacy Officer",
        description:
          "Procedures for identifying, investigating, and reporting breaches of unsecured PHI per the HIPAA Breach Notification Rule (45 CFR Part 164, Subpart D).",
        content: `# HIPAA Breach Notification Procedures

## 1. Purpose

These procedures establish the framework for identifying, investigating, and reporting breaches of unsecured protected health information (PHI) in compliance with the HIPAA Breach Notification Rule (45 CFR 164.400-414).

## 2. Breach Definition

A "breach" is the acquisition, access, use, or disclosure of PHI in a manner not permitted by the Privacy Rule which compromises the security or privacy of the PHI.

### 2.1 Presumption of Breach
Any impermissible use or disclosure of PHI is presumed to be a breach unless the covered entity or business associate demonstrates a low probability that the PHI has been compromised.

### 2.2 Exclusions
The following are not considered breaches:
- Unintentional acquisition by a workforce member acting in good faith and within scope of authority, with no further impermissible use or disclosure
- Inadvertent disclosure by an authorized person to another authorized person within the same entity
- Disclosure where the recipient would not reasonably be able to retain the information

## 3. Four-Factor Risk Assessment

When an impermissible use or disclosure occurs, conduct a risk assessment considering:

1. **Nature and extent of PHI involved**: Types of identifiers, sensitivity, and likelihood of re-identification
2. **Unauthorized person**: Identity of the person who impermissibly used or received the PHI
3. **Acquisition or viewing**: Whether the PHI was actually acquired or viewed versus merely accessed
4. **Mitigation**: Extent to which the risk to the PHI has been mitigated (e.g., assurances of deletion, encryption applied)

## 4. Notification Requirements

### 4.1 Individual Notification (164.404)
- **Timeline**: Without unreasonable delay, no later than 60 calendar days from discovery
- **Method**: Written notice via first-class mail or email (if individual has agreed to electronic notice)
- **Content**: Description of the breach, types of information involved, steps individuals should take, actions taken by the entity, and contact information
- **Substitute notice**: If insufficient contact information for 10+ individuals, conspicuous posting on website for 90 days or major media notice

### 4.2 HHS Notification (164.408)
- **500+ individuals**: Submit to HHS contemporaneously with individual notification via the HHS Breach Reporting Portal (https://ocrportal.hhs.gov/ocr/breach/wizard_breach.jsf)
- **Fewer than 500**: Maintain breach log and submit annually to HHS by March 1 of the following calendar year

### 4.3 Media Notification (164.406)
- **500+ residents of a state or jurisdiction**: Notify prominent media outlets serving that state
- **Timeline**: Without unreasonable delay, no later than 60 calendar days
- **Content**: Same as individual notification content

## 5. Business Associate Breach Obligations

Business associates must:
- Report breaches to the covered entity within the timeframe specified in the BAA (maximum 60 days per 164.410)
- Identify each individual whose unsecured PHI was or is reasonably believed to have been breached
- Provide all information necessary for the covered entity to fulfill its notification obligations

## 6. State Law Coordination

### 6.1 California (CMIA)
15 business days from discovery, AG notification if 500+, parallel to HIPAA

### 6.2 Texas (HB 300)
60 days, AG notification if 250+, consistent with HIPAA timeline

### 6.3 New York (SHIELD Act)
Without unreasonable delay, AG notification if 500+, operates alongside HIPAA

### 6.4 Other States
Consult the Breach Notification Rule Matrix for state-specific requirements

## 7. Investigation and Documentation

- Preserve all evidence related to the incident
- Conduct root cause analysis
- Document the risk assessment and breach determination
- Maintain all records for 6 years per 164.530(j)
- Prepare corrective action plan

## 8. Post-Breach Remediation

- Implement technical and administrative safeguards to prevent recurrence
- Update security and privacy policies as needed
- Provide additional training to affected workforce members
- Monitor for subsequent unauthorized use of compromised PHI
- Prepare for potential OCR investigation

**Document Control**
Version: 1.4 | Classification: Internal | CFR Reference: 45 CFR 164.400-414`,
        publishedAt: subDays(now, 30),
        nextReviewDate: addMonths(now, 9),
        lastReviewedAt: subDays(now, 30),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // HIPAA BUSINESS ASSOCIATE AGREEMENT (MASTER)
      // ============================================
      {
        title: "Master Business Associate Agreement",
        type: "hipaa_baa",
        category: "Healthcare Compliance",
        frameworks: ["HIPAA"],
        status: "published" as const,
        version: "4.0",
        owner: "Privacy Officer",
        description:
          "Master Business Associate Agreement template satisfying requirements of 45 CFR 164.504(e) and the HIPAA Omnibus Rule for all entities handling PHI.",
        content: `# Master Business Associate Agreement

## BUSINESS ASSOCIATE AGREEMENT

This Business Associate Agreement ("Agreement") is entered into as of the date of last signature below, between the Covered Entity and the Business Associate identified in the applicable service agreement.

## 1. Definitions

**Business Associate** means an entity that creates, receives, maintains, or transmits PHI on behalf of the Covered Entity.

**Covered Entity** means a health plan, health care clearinghouse, or health care provider that transmits health information electronically.

**Protected Health Information (PHI)** means individually identifiable health information as defined in 45 CFR 160.103.

**Security Incident** means the attempted or successful unauthorized access, use, disclosure, modification, or destruction of information or interference with system operations per 45 CFR 164.304.

**Unsecured PHI** means PHI that is not rendered unusable, unreadable, or indecipherable to unauthorized persons through use of a technology or methodology specified by HHS guidance.

## 2. Obligations of Business Associate

### 2.1 Permitted Uses and Disclosures
Business Associate shall not use or disclose PHI other than as permitted or required by this Agreement or as required by law.

### 2.2 Safeguards
Business Associate shall implement administrative, physical, and technical safeguards that reasonably and appropriately protect the confidentiality, integrity, and availability of ePHI per 45 CFR 164.308, 164.310, and 164.312.

### 2.3 Reporting
Business Associate shall report to Covered Entity:
- Any use or disclosure of PHI not provided for by this Agreement
- Any security incident of which it becomes aware
- Any breach of unsecured PHI without unreasonable delay and no later than 60 calendar days after discovery

### 2.4 Subcontractors
Business Associate shall ensure that any subcontractor that creates, receives, maintains, or transmits PHI agrees to the same restrictions and conditions per 45 CFR 164.504(e)(2)(ii)(D).

### 2.5 Access to PHI
Business Associate shall make PHI available to Covered Entity or to individuals as required under 45 CFR 164.524.

### 2.6 Amendment
Business Associate shall make PHI available for amendment and incorporate amendments per 45 CFR 164.526.

### 2.7 Accounting of Disclosures
Business Associate shall maintain and make available information required for an accounting of disclosures per 45 CFR 164.528.

### 2.8 HHS Access
Business Associate shall make its internal practices, books, and records available to the Secretary of HHS for determining compliance.

### 2.9 Minimum Necessary
Business Associate shall limit uses and disclosures to the minimum necessary to accomplish the intended purpose.

## 3. Permitted Uses and Disclosures by Business Associate

### 3.1 General Use and Disclosure
Except as otherwise limited in this Agreement, Business Associate may use or disclose PHI to perform functions, activities, or services as specified in the underlying service agreement.

### 3.2 Proper Management and Administration
Business Associate may use PHI for its proper management and administration, and may disclose PHI for that purpose if the disclosure is required by law or Business Associate obtains reasonable assurances that the information will be held confidentially.

### 3.3 Data Aggregation
Business Associate may use PHI to provide data aggregation services relating to the health care operations of the Covered Entity.

### 3.4 De-identification
Business Associate may de-identify PHI in accordance with 45 CFR 164.514(a)-(c).

## 4. Obligations of Covered Entity

### 4.1 Notice of Privacy Practices
Covered Entity shall notify Business Associate of any limitations in its Notice of Privacy Practices that may affect Business Associate's use or disclosure of PHI.

### 4.2 Restrictions
Covered Entity shall notify Business Associate of any agreed-upon restrictions on use or disclosure per 45 CFR 164.522.

### 4.3 Permissions
Covered Entity shall not request Business Associate to use or disclose PHI in any manner that would not be permissible under the Privacy Rule.

## 5. Term and Termination

### 5.1 Term
This Agreement shall be effective for the duration of the underlying service agreement.

### 5.2 Termination for Cause
Covered Entity may terminate this Agreement if it determines that Business Associate has violated a material term of this Agreement. Covered Entity shall provide Business Associate with 30 days to cure the breach.

### 5.3 Effect of Termination
Upon termination, Business Associate shall return or destroy all PHI, if feasible. If return or destruction is not feasible, Business Associate shall extend the protections of this Agreement to the PHI and limit further uses and disclosures.

## 6. Miscellaneous

### 6.1 Regulatory References
This Agreement incorporates the requirements of 45 CFR 164.504(e), as amended by the HITECH Act and the HIPAA Omnibus Rule.

### 6.2 Amendment
This Agreement may not be modified except in writing signed by both parties.

### 6.3 Survival
Certain obligations shall survive termination of this Agreement, including obligations regarding PHI retention and protection.

**Document Control**
Version: 4.0 | Classification: Confidential | CFR Reference: 45 CFR 164.504(e)`,
        publishedAt: subDays(now, 90),
        nextReviewDate: addMonths(now, 3),
        lastReviewedAt: subDays(now, 90),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // HIPAA CONTINGENCY AND DISASTER RECOVERY PLAN
      // ============================================
      {
        title: "HIPAA Contingency and Disaster Recovery Plan",
        type: "hipaa_contingency",
        category: "Healthcare Compliance",
        frameworks: ["HIPAA"],
        status: "published" as const,
        version: "2.2",
        owner: "Security Officer",
        description:
          "Contingency plan covering data backup, disaster recovery, and emergency mode operations for ePHI systems per 45 CFR 164.308(a)(7).",
        content: `# HIPAA Contingency and Disaster Recovery Plan

## 1. Purpose

This plan establishes the procedures for responding to emergencies or disasters affecting systems that contain electronic protected health information (ePHI) per 45 CFR 164.308(a)(7).

## 2. Scope

This plan covers all systems, applications, and infrastructure classified as critical or essential for ePHI processing, including:
- Electronic Health Record (EHR) systems
- Practice Management Systems
- Health Information Exchange (HIE) connections
- Billing and Claims Processing systems
- Communication systems used for PHI
- Backup and archival systems

## 3. Data Backup Plan - 164.308(a)(7)(ii)(A)

### 3.1 Backup Schedule
- **Critical ePHI databases**: Real-time replication + daily snapshots
- **Application configurations**: Daily automated backups
- **File shares with ePHI**: Daily incremental, weekly full
- **System state backups**: Weekly

### 3.2 Backup Security
- All backups encrypted using AES-256
- Encryption keys managed through the Key Management System
- Off-site backup storage at geographically separate facility (minimum 100 miles)
- Quarterly backup restoration testing

### 3.3 Backup Verification
- Automated integrity checks after each backup
- Monthly test restoration of randomly selected data sets
- Annual full restoration test of critical systems

## 4. Disaster Recovery Plan - 164.308(a)(7)(ii)(B)

### 4.1 Recovery Objectives
| System Tier | RTO | RPO | Examples |
|---|---|---|---|
| Tier 1 - Critical | 4 hours | 1 hour | EHR, clinical systems |
| Tier 2 - Essential | 24 hours | 4 hours | Billing, scheduling |
| Tier 3 - Important | 72 hours | 24 hours | Analytics, reporting |
| Tier 4 - Non-critical | 1 week | 1 week | Training, development |

### 4.2 Recovery Procedures
1. Incident assessment and declaration
2. Activation of recovery team
3. Damage assessment and prioritization
4. Recovery of Tier 1 systems at alternate processing facility
5. Sequential recovery of Tier 2-4 systems
6. Data integrity verification
7. User acceptance testing
8. Return to primary operations

### 4.3 Alternate Processing Facility
- Cloud-based disaster recovery environment
- Pre-configured system images for critical systems
- Network connectivity to required external systems
- Tested annually for operational readiness

## 5. Emergency Mode Operation Plan - 164.308(a)(7)(ii)(C)

### 5.1 Emergency Declaration
- Criteria for emergency declaration
- Authorization levels (Security Officer, CISO, or designee)
- Communication to workforce and business associates

### 5.2 Critical Business Functions During Emergency
- Patient care coordination (manual procedures)
- Medication management (downtime procedures)
- Emergency department operations
- Lab and radiology result delivery
- Pharmacy operations

### 5.3 Security During Emergency Mode
- Maintain minimum necessary ePHI access
- Emergency access (break-glass) procedures
- Enhanced logging and monitoring
- Post-emergency access audit

## 6. Testing and Revision - 164.308(a)(7)(ii)(D)

### 6.1 Testing Schedule
- **Tabletop exercises**: Semi-annually
- **Functional recovery test**: Annually
- **Full-scale simulation**: Every two years
- **Backup restoration tests**: Quarterly

### 6.2 Test Documentation
- Test objectives and scope
- Participants and roles
- Test results and observations
- Identified gaps and remediation actions
- Lessons learned and plan updates

## 7. Applications and Data Criticality Analysis - 164.308(a)(7)(ii)(E)

All systems are classified based on their criticality to ePHI operations and patient safety. The criticality analysis is reviewed annually and updated when significant changes occur.

**Document Control**
Version: 2.2 | Classification: Internal | CFR Reference: 45 CFR 164.308(a)(7)`,
        publishedAt: subDays(now, 120),
        nextReviewDate: addMonths(now, 3),
        lastReviewedAt: subDays(now, 120),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // HIPAA WORKFORCE TRAINING PROGRAM
      // ============================================
      {
        title: "HIPAA Workforce Training Program",
        type: "hipaa_training",
        category: "Healthcare Compliance",
        frameworks: ["HIPAA"],
        status: "published" as const,
        version: "2.0",
        owner: "Privacy Officer",
        description:
          "Workforce training program documentation covering privacy and security awareness requirements per 45 CFR 164.308(a)(5) and 164.530(b).",
        content: `# HIPAA Workforce Training Program

## 1. Purpose

This document establishes the workforce training program for HIPAA Privacy and Security Rule compliance per 45 CFR 164.308(a)(5) (Security Awareness and Training) and 45 CFR 164.530(b) (Training Requirements).

## 2. Applicability

This program applies to all workforce members as defined by HIPAA: employees, volunteers, trainees, and other persons whose conduct, in the performance of work for the covered entity or business associate, is under the direct control of such entity.

## 3. Training Requirements

### 3.1 New Workforce Member Orientation
All new workforce members must complete HIPAA training within 14 days of their start date. Training includes:
- Overview of HIPAA Privacy and Security Rules
- Organizational privacy and security policies
- Individual responsibilities for PHI protection
- Reporting procedures for suspected violations
- Sanctions for non-compliance

### 3.2 Annual Refresher Training
All workforce members must complete annual refresher training covering:
- Updates to HIPAA regulations and organizational policies
- Common privacy and security scenarios
- Breach notification procedures
- Recent incidents and lessons learned
- Emerging threats (phishing, social engineering, ransomware)

### 3.3 Role-Specific Training
Additional training based on job function:

**Clinical Staff**: PHI access protocols, verbal disclosure safeguards, patient rights, minimum necessary standard application in clinical settings

**IT and Security Staff**: Technical safeguard implementation, audit log management, encryption standards, incident response procedures, vulnerability management

**Management**: Oversight responsibilities, access authorization authority, sanction enforcement, compliance reporting

**Privacy/Security Officers**: Advanced regulatory interpretation, OCR audit preparation, risk analysis methodology, breach determination process

**Business Associate Coordinators**: BAA requirements, vendor risk assessment, BA compliance monitoring

### 3.4 Material Change Training
When material changes to policies occur, affected workforce members receive targeted training within 30 days of the change effective date.

## 4. Training Delivery

### 4.1 Methods
- Online learning management system (LMS) modules
- In-person instructor-led sessions
- Department-specific workshops
- Simulated phishing exercises (quarterly)
- Security awareness bulletins (monthly)

### 4.2 Competency Assessment
- Post-training assessments with 80% passing threshold
- Failed assessments require remediation and retesting within 14 days
- Practical scenario-based evaluations for role-specific training

## 5. Training Content Areas

### 5.1 Privacy Rule Topics
- PHI definition and identification
- Uses and disclosures (TPO, authorized, required)
- Minimum necessary standard
- Patient rights under HIPAA
- Notice of Privacy Practices
- De-identification methods
- Business associate requirements

### 5.2 Security Rule Topics
- ePHI safeguards (administrative, physical, technical)
- Password and authentication management
- Workstation security and clean desk policy
- Mobile device and remote work security
- Email and communication security
- Physical security and visitor management
- Incident identification and reporting

### 5.3 Breach Notification Topics
- Breach definition and examples
- Reporting obligations and timelines
- Workforce member reporting procedures
- Investigation cooperation requirements

## 6. Documentation and Recordkeeping

### 6.1 Training Records
Maintained for each workforce member:
- Training completion dates
- Assessment scores
- Acknowledgment of policies
- Remediation activities

### 6.2 Retention
All training records retained for 6 years per 45 CFR 164.530(j).

## 7. Compliance Monitoring

### 7.1 Metrics
- Training completion rate (target: 100% within required timeframes)
- Assessment pass rates
- Phishing simulation results
- Incident reports related to training gaps

### 7.2 Reporting
Quarterly training compliance reports to Privacy and Security Officers, with annual summary to senior leadership.

**Document Control**
Version: 2.0 | Classification: Internal | CFR Reference: 45 CFR 164.308(a)(5), 164.530(b)`,
        publishedAt: subDays(now, 15),
        nextReviewDate: addMonths(now, 9),
        lastReviewedAt: subDays(now, 15),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // HIPAA ePHI ACCESS AND ENCRYPTION POLICY
      // ============================================
      {
        title: "ePHI Access Control and Encryption Policy",
        type: "hipaa_access",
        category: "Healthcare Compliance",
        frameworks: ["HIPAA"],
        status: "under_review" as const,
        version: "1.8",
        owner: "Security Officer",
        description:
          "Access control and encryption policy for ePHI implementing technical safeguards per 45 CFR 164.312(a)(1) and 164.312(e)(1).",
        content: `# ePHI Access Control and Encryption Policy

## 1. Purpose

This policy establishes access control and encryption requirements for all systems containing electronic protected health information (ePHI) per the HIPAA Security Rule technical safeguards (45 CFR 164.312).

## 2. Access Control Requirements - 164.312(a)(1)

### 2.1 Unique User Identification - 164.312(a)(2)(i) [Required]
- Every workforce member must have a unique user identifier
- Shared, generic, or group accounts are prohibited for ePHI access
- Service accounts must be individually tracked and assigned to responsible administrators

### 2.2 Emergency Access Procedure - 164.312(a)(2)(ii) [Required]
- Break-glass emergency access accounts maintained for critical ePHI systems
- Activation requires documented justification
- All emergency access events logged and reviewed within 24 hours
- Post-emergency access audit conducted by Security Officer

### 2.3 Automatic Logoff - 164.312(a)(2)(iii) [Addressable]
Implementation decision: IMPLEMENTED
- Clinical workstations: 10-minute inactivity timeout
- Administrative workstations: 15-minute inactivity timeout
- High-sensitivity systems: 5-minute inactivity timeout
- Remote access sessions: 15-minute inactivity timeout

### 2.4 Encryption and Decryption - 164.312(a)(2)(iv) [Addressable]
Implementation decision: IMPLEMENTED
- All ePHI at rest encrypted using AES-256
- Database-level encryption for ePHI data stores
- Full-disk encryption on all devices with potential ePHI access
- Encryption key management per organizational KMS policy

## 3. Transmission Security - 164.312(e)(1)

### 3.1 Integrity Controls - 164.312(e)(2)(i) [Addressable]
Implementation decision: IMPLEMENTED
- TLS 1.2 minimum for all ePHI in transit (TLS 1.3 preferred)
- Message integrity verification via HMAC
- Digital signatures for sensitive transmissions

### 3.2 Encryption - 164.312(e)(2)(ii) [Addressable]
Implementation decision: IMPLEMENTED
- VPN required for remote ePHI access
- End-to-end encryption for ePHI messaging
- Secure email (S/MIME or equivalent) for external PHI transmission
- Prohibition of unencrypted ePHI transmission (email, FTP, HTTP)

## 4. Authentication - 164.312(d)

### 4.1 Person or Entity Authentication [Required]
- Multi-factor authentication required for:
  - Remote access to ePHI systems
  - Administrative/privileged accounts
  - Access to ePHI from new devices
- Approved authentication factors: password + OTP, password + hardware token, biometric + PIN

## 5. Audit Controls - 164.312(b) [Required]

- All ePHI access events logged (read, create, modify, delete, print, export)
- Log content: user ID, timestamp, action, resource accessed, source IP, success/failure
- Logs retained for minimum 6 years
- Automated alerts for suspicious access patterns
- Weekly log review by designated security personnel

## 6. Access Review Schedule

| Review Type | Frequency | Responsible Party |
|---|---|---|
| User access certification | Quarterly | Department managers |
| Privileged access review | Monthly | Security Officer |
| Terminated user audit | Within 24 hours of termination | HR + IT |
| Role change access review | Within 48 hours of change | Manager + IT |
| Emergency access audit | Within 24 hours of use | Security Officer |

## 7. Policy Review

This policy is under review for version 2.0 updates to incorporate recent HHS guidance on recognized security practices per the HIPAA Safe Harbor provision (Public Law 116-321).

**Document Control**
Version: 1.8 | Classification: Internal | Status: Under Review | CFR Reference: 45 CFR 164.312`,
        nextReviewDate: addMonths(now, 1),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // CHANGE MANAGEMENT POLICY
      // ============================================
      {
        title: "Change Management Policy",
        type: "change_management",
        category: "Information Security",
        frameworks: ["ISO 27001", "SOC 2", "DORA"],
        status: "published" as const,
        version: "2.5",
        owner: "IT Operations Manager",
        description:
          "Comprehensive change management policy governing all changes to information systems, infrastructure, applications, and configurations.",
        content: `# Change Management Policy

## 1. Purpose

This policy establishes a structured process for managing all changes to information systems, infrastructure, applications, and configurations to minimize risk and ensure service continuity. Aligned with ISO 27001 Annex A.8.32, SOC 2 CC8.1, and DORA Article 9.

## 2. Scope

This policy applies to all changes affecting:
- Production and pre-production environments
- Network infrastructure and security configurations
- Applications, databases, and middleware
- Operating systems and firmware
- Cloud services and third-party integrations
- Business processes dependent on IT systems

## 3. Change Categories

### 3.1 Standard Changes
Pre-approved, low-risk, routine changes with documented procedures. Examples: password resets, scheduled patching, user provisioning within existing roles.

### 3.2 Normal Changes
Non-emergency changes requiring formal review and approval. Classified by risk level:
- **Low Risk**: Minimal impact, reversible (e.g., minor configuration updates)
- **Medium Risk**: Moderate impact, limited blast radius (e.g., application updates, firewall rule changes)
- **High Risk**: Significant impact, potentially irreversible (e.g., database schema changes, infrastructure migrations)

### 3.3 Emergency Changes
Urgent changes required to restore service or prevent imminent security breach. Expedited approval process with mandatory post-implementation review.

## 4. Change Request Process

### 4.1 Submission
All change requests must include:
- Description of the proposed change and business justification
- Risk assessment (likelihood and impact of failure)
- Rollback plan with estimated rollback time
- Testing evidence from non-production environments
- Affected systems, services, and stakeholders
- Implementation schedule and maintenance window
- Communication plan

### 4.2 Review and Approval
- **Low Risk**: Peer review + team lead approval
- **Medium Risk**: Change Advisory Board (CAB) review + manager approval
- **High Risk**: Full CAB review + director approval + security review
- **Emergency**: CISO or on-call manager approval with retrospective CAB review within 5 business days

### 4.3 Implementation
- Changes implemented only during approved maintenance windows (except emergencies)
- Real-time monitoring during and after implementation
- Validation testing against acceptance criteria
- Rollback execution if acceptance criteria not met

### 4.4 Post-Implementation Review
- Verification that change achieved intended outcome
- Incident correlation analysis (72-hour monitoring window)
- Documentation update (runbooks, architecture diagrams, CMDB)
- Lessons learned for failed or problematic changes

## 5. Change Advisory Board (CAB)

### 5.1 Composition
- IT Operations Manager (Chair)
- Security representative
- Application development lead
- Infrastructure team representative
- Business stakeholder representative(s)
- Compliance officer (for regulatory-impacting changes)

### 5.2 Meeting Cadence
- Weekly scheduled CAB meetings for normal changes
- Ad-hoc emergency CAB sessions as needed
- Monthly review of change metrics and trends

## 6. Controls and Documentation

### 6.1 Audit Trail
All changes recorded with:
- Unique change identifier
- Requestor, approver(s), and implementer
- Timestamps (request, approval, implementation, closure)
- Test results and approval evidence
- Post-implementation verification results

### 6.2 Separation of Duties
- Change requestor cannot be sole approver
- Developer cannot deploy to production without independent approval
- Emergency changes require retrospective approval from a different individual

### 6.3 Metrics
- Change success rate (target: >95%)
- Emergency change percentage (target: <10%)
- Mean time to implement approved changes
- Change-related incidents per quarter

## 7. Regulatory Alignment

- **ISO 27001 A.8.32**: Change management in information processing facilities
- **SOC 2 CC8.1**: Changes to infrastructure, data, software, and procedures are authorized, designed, developed, configured, documented, tested, approved, and implemented
- **DORA Article 9**: ICT change management procedures ensuring controlled changes to ICT systems

**Document Control**
Version: 2.5 | Classification: Internal | Review Cycle: Annual`,
        publishedAt: subDays(now, 40),
        nextReviewDate: addMonths(now, 8),
        lastReviewedAt: subDays(now, 40),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // ASSET MANAGEMENT POLICY
      // ============================================
      {
        title: "Asset Management Policy",
        type: "asset_management",
        category: "Information Security",
        frameworks: ["ISO 27001", "SOC 2", "NIST CSF"],
        status: "published" as const,
        version: "2.0",
        owner: "IT Operations Manager",
        description:
          "Policy governing the identification, classification, handling, and lifecycle management of all information assets including hardware, software, data, and cloud resources.",
        content: `# Asset Management Policy

## 1. Purpose

This policy establishes requirements for identifying, classifying, and managing information assets throughout their lifecycle to ensure appropriate protection aligned with business value and regulatory requirements. Addresses ISO 27001 Annex A.5.9-5.14, SOC 2 CC6.1, and NIST CSF ID.AM.

## 2. Scope

Applies to all assets owned, leased, or managed by the organization:
- Hardware assets (servers, workstations, mobile devices, network equipment)
- Software assets (applications, operating systems, licenses, SaaS subscriptions)
- Data assets (databases, file stores, backups, archives)
- Cloud resources (IaaS, PaaS, SaaS instances)
- Cryptographic assets (keys, certificates, wallets, HSMs)
- Physical media (removable storage, printed documents)

## 3. Asset Inventory

### 3.1 Registration Requirements
All assets must be registered in the Configuration Management Database (CMDB) with:
- Unique asset identifier
- Asset type and description
- Owner and custodian
- Location (physical or cloud region)
- Classification level
- Acquisition date and expected end-of-life
- Associated services and dependencies
- Licensing and support contract details

### 3.2 Discovery and Reconciliation
- Automated asset discovery scans: weekly for network-connected assets
- Cloud resource inventory synchronization: daily
- Manual reconciliation of CMDB against physical inventory: quarterly
- Shadow IT detection and remediation process

## 4. Asset Classification

### 4.1 Classification Levels
| Level | Definition | Examples | Controls |
|---|---|---|---|
| **Public** | No harm if disclosed | Marketing materials, public website | No special handling |
| **Internal** | Business use only | Internal communications, procedures | Access restricted to workforce |
| **Confidential** | Significant harm if disclosed | Financial data, PII, customer data | Encryption, access control, logging |
| **Restricted** | Severe harm if disclosed | Cryptographic keys, ePHI, trade secrets | Encryption, MFA, DLP, strict need-to-know |

### 4.2 Labeling
- Digital assets: metadata tags in CMDB and file systems
- Physical assets: asset tags with classification labels
- Cloud resources: resource tags matching classification schema

## 5. Asset Handling

### 5.1 Acceptable Use
Each classification level has defined handling requirements for:
- Storage (at rest encryption requirements)
- Transmission (in transit encryption requirements)
- Sharing (internal and external sharing rules)
- Printing and physical handling
- Mobile device and remote access

### 5.2 Secure Disposal
- **Hardware**: NIST 800-88 compliant media sanitization (clear, purge, or destroy based on classification)
- **Software**: License decommissioning and access revocation
- **Data**: Cryptographic erasure or physical destruction with certificate of destruction
- **Cloud**: Resource deletion with verification and data remanence assessment

## 6. Ownership and Responsibilities

### 6.1 Asset Owner
- Accountable for asset classification and protection
- Approves access to the asset
- Reviews classification annually or upon significant change
- Ensures compliance with handling requirements

### 6.2 Asset Custodian
- Day-to-day management and operational security
- Implements controls defined by the owner
- Reports security incidents and vulnerabilities
- Maintains asset records in CMDB

## 7. Lifecycle Management

### 7.1 Acquisition
- Security requirements defined before procurement
- Vendor security assessment for new software/services
- License compliance verification
- CMDB registration within 5 business days of deployment

### 7.2 Maintenance
- Patch management per the Vulnerability Management Policy
- Configuration baseline monitoring
- License renewal tracking (60-day advance warning)
- End-of-life and end-of-support tracking

### 7.3 Decommissioning
- Data migration or secure deletion
- Access revocation and credential rotation
- CMDB record update (status: decommissioned)
- Physical disposal per secure disposal procedures

## 8. Cryptographic Asset Management

### 8.1 Blockchain-Specific Assets
- Wallet addresses: registered with classification and owner
- Private keys: hardware security module (HSM) storage required for Restricted classification
- Smart contracts: registered with deployment address, version, and audit status
- Node infrastructure: registered with network, consensus role, and uptime requirements

**Document Control**
Version: 2.0 | Classification: Internal | Review Cycle: Annual`,
        publishedAt: subDays(now, 55),
        nextReviewDate: addMonths(now, 7),
        lastReviewedAt: subDays(now, 55),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // DORA ICT RISK MANAGEMENT FRAMEWORK
      // ============================================
      {
        title: "DORA ICT Risk Management Framework",
        type: "dora_ict_risk",
        category: "Regulatory Compliance",
        frameworks: ["DORA"],
        status: "published" as const,
        version: "1.5",
        owner: "Chief Information Security Officer",
        description:
          "ICT risk management framework implementing DORA Articles 5-16 requirements for digital operational resilience, ICT incident management, and third-party risk oversight.",
        content: `# DORA ICT Risk Management Framework

## 1. Purpose and Regulatory Basis

This framework establishes the ICT risk management practices required by the Digital Operational Resilience Act (Regulation (EU) 2022/2554). It implements requirements from DORA Articles 5-16 and associated Regulatory Technical Standards (RTS).

The management body bears ultimate responsibility for the ICT risk management framework per Article 5(2).

## 2. Governance Structure

### 2.1 Management Body Responsibilities (Article 5)
- Define, approve, and oversee the ICT risk management framework
- Allocate sufficient budget and resources for ICT security
- Approve the digital operational resilience strategy
- Review and approve ICT business continuity and disaster recovery plans
- Receive regular reporting on ICT risks and incidents

### 2.2 ICT Risk Management Function
- Independent ICT risk management function (or clearly assigned responsibilities for smaller entities)
- Direct reporting line to management body
- Separation from ICT operations where proportionate

### 2.3 Three Lines of Defense
- **First Line**: ICT operations teams managing day-to-day ICT risk
- **Second Line**: ICT risk management and compliance functions
- **Third Line**: Internal audit providing independent assurance

## 3. ICT Risk Identification and Assessment (Article 8)

### 3.1 ICT Asset Inventory
Comprehensive inventory of all ICT assets including:
- Hardware, software, and network components
- ICT services provided by third-party providers
- Information assets and data flows
- Cryptographic assets and key management infrastructure
- Dependencies and interconnections between assets

### 3.2 Risk Assessment Methodology
- Annual comprehensive ICT risk assessment
- Ad-hoc assessments triggered by significant changes or incidents
- Threat landscape analysis incorporating cyber threat intelligence
- Vulnerability assessments and penetration testing results
- Business impact analysis for critical functions

### 3.3 Risk Tolerance
- ICT risk appetite statement approved by management body
- Risk tolerance levels defined per critical function
- Escalation thresholds for risk acceptance decisions

## 4. ICT Incident Management (Articles 17-23)

### 4.1 Incident Classification
Major ICT-related incidents classified based on:
- Number of clients/counterparties affected
- Duration of the incident
- Geographical spread
- Data losses (integrity, confidentiality, availability)
- Economic impact
- Criticality of services affected

### 4.2 Incident Reporting (Article 19)
- **Initial notification**: Within 4 hours of classifying as major (to competent authority)
- **Intermediate report**: Within 72 hours with updated analysis
- **Final report**: Within 1 month with root cause and remediation

### 4.3 Significant Cyber Threats (Article 19a)
- Voluntary reporting of significant cyber threats to competent authority
- Information sharing with relevant authorities and peers

## 5. Digital Operational Resilience Testing (Articles 24-27)

### 5.1 Basic Testing Program (Article 25)
All financial entities must conduct:
- Vulnerability assessments and scans
- Open-source software security analysis
- Network security assessments
- Gap analyses against standards
- Physical security reviews
- Compatibility and performance testing
- Source code reviews where feasible
- Scenario-based testing

### 5.2 Advanced Testing - TLPT (Article 26)
Entities identified by competent authorities must conduct Threat-Led Penetration Testing:
- At least every 3 years
- Covering critical functions and services
- Using qualified external testers (with limited internal participation)
- Following TIBER-EU or equivalent framework
- Results shared with competent authority

### 5.3 Testing of ICT Tools and Systems (Article 25)
- Testing after significant changes to ICT infrastructure
- Annual testing program covering all critical systems
- Testing results documented and remediation tracked

## 6. ICT Third-Party Risk Management (Articles 28-44)

### 6.1 Pre-Contractual Assessment
- Due diligence on ICT third-party service providers
- Assessment of concentration risk
- Evaluation of sub-outsourcing chains
- Verification of business continuity capabilities

### 6.2 Contractual Requirements (Article 30)
Contracts with ICT third-party providers must include:
- Service level descriptions and performance targets
- Data location and processing requirements
- Incident notification obligations
- Audit and access rights
- Exit strategies and transition assistance
- Sub-outsourcing conditions and approval rights

### 6.3 Critical ICT Third-Party Providers
- Register of all ICT third-party arrangements
- Enhanced oversight for critical/important functions
- Exit strategies for critical providers
- Concentration risk monitoring at entity and sectoral level

### 6.4 Oversight Framework for Critical Providers (Articles 31-44)
- Designation of critical ICT third-party providers by ESAs
- Lead overseer appointment and powers
- Recommendations and compliance monitoring

## 7. Information Sharing (Article 45)

- Participation in threat intelligence sharing arrangements
- Anonymization and pseudonymization of shared information
- Compliance with competition law and data protection requirements
- Notification to competent authority of participation in sharing arrangements

## 8. Proportionality

This framework is applied proportionally based on:
- Size and overall risk profile of the entity
- Nature, scale, and complexity of services
- Criticality of functions supported by ICT systems

Simplified requirements apply to entities meeting the criteria in Article 16.

**Document Control**
Version: 1.5 | Classification: Internal | Regulatory Reference: EU Regulation 2022/2554`,
        publishedAt: subDays(now, 35),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 35),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // MiCA CASP GOVERNANCE & MARKET INTEGRITY
      // ============================================
      {
        title: "MiCA CASP Governance and Market Integrity Policy",
        type: "mica_casp_governance",
        category: "Regulatory Compliance",
        frameworks: ["MiCA"],
        status: "published" as const,
        version: "2.0",
        owner: "Chief Compliance Officer",
        description:
          "Governance framework for Crypto-Asset Service Providers implementing MiCA Regulation requirements for authorization, organizational standards, and market integrity.",
        content: `# MiCA CASP Governance and Market Integrity Policy

## 1. Purpose

This policy establishes the governance framework, organizational requirements, and market integrity controls for Crypto-Asset Service Provider (CASP) operations under the Markets in Crypto-Assets Regulation (EU) 2023/1114.

## 2. CASP Authorization and Organizational Requirements (Title V)

### 2.1 Authorization Maintenance
- Ongoing compliance with authorization conditions per Article 59
- Notification to competent authority of material changes within prescribed timeframes
- Minimum capital requirements maintained at all times (Article 67)
- Professional indemnity insurance where applicable

### 2.2 Organizational Requirements (Article 68)
- Sound internal governance arrangements
- Clear organizational structure with defined responsibilities
- Adequate internal control mechanisms
- Effective procedures for risk assessment and management
- Business continuity policy and plans
- Adequate ICT systems and security per DORA

### 2.3 Management Body (Article 68)
- Members of sufficient good repute and competence
- At least one management body member with adequate crypto-asset knowledge
- Collective suitability assessment
- Conflicts of interest management at management body level

## 3. Conduct of Business Rules (Articles 73-82)

### 3.1 General Obligations
- Act honestly, fairly, and professionally in clients' best interests
- Provide clients with fair, clear, and not misleading information
- Warn clients of risks associated with crypto-assets
- No discrimination between clients without objective justification

### 3.2 Information to Clients
- Disclosure of CASP identity, regulatory status, and complaint procedures
- Clear fee and charge disclosures before transaction execution
- Information on applicable investor protection mechanisms
- Risk warnings for volatile and illiquid crypto-assets

### 3.3 Suitability and Appropriateness
- Suitability assessment for crypto-asset advisory services
- Appropriateness assessment for complex crypto-asset services
- Knowledge and experience evaluation
- Risk tolerance assessment aligned with client profile

## 4. Custody and Safeguarding (Article 75)

### 4.1 Safeguarding Requirements
- Segregation of client crypto-assets from own assets
- Robust custody arrangements with adequate controls
- Insurance or guarantees covering liability for loss
- Reconciliation procedures for client assets (daily minimum)

### 4.2 Custody Policy
- Supported blockchains and custody mechanisms
- Private key management (generation, storage, backup, rotation)
- Multi-signature or threshold signature requirements
- Cold storage vs. hot wallet allocation ratios
- Incident response for custody-related events

## 5. Market Integrity (Title VI)

### 5.1 Market Abuse Prevention (Articles 86-92)

**Inside Information (Article 87)**
- Definition and identification of inside information
- Insider lists maintenance and management
- Prohibition on unlawful disclosure
- Pre-disclosure procedures for legitimate business purposes

**Market Manipulation (Article 91)**
- Surveillance systems for detecting manipulative behaviors
- Prohibited practices: wash trading, spoofing, layering, pump-and-dump
- Suspicious transaction and order reporting (STOR) to competent authority
- Employee personal dealing restrictions and monitoring

### 5.2 Public Disclosure
- Disclosure of inside information as soon as possible per Article 88
- Conditions for delayed disclosure
- Disclosure to competent authority when disclosure is delayed
- Website publication requirements

### 5.3 Whistleblowing (Article 92)
- Internal reporting channel for suspected violations
- Protection against retaliation
- Anonymity guarantees where legally permissible
- Escalation to competent authority when appropriate

## 6. Crypto-Asset Whitepaper Requirements (Title II-IV)

### 6.1 Content Standards
- Fair, clear, and not misleading presentation
- Required content per Article 6 (asset-referenced tokens), Article 51 (e-money tokens), or Article 19 (other crypto-assets)
- Risk factor disclosure
- Technology and protocol description
- Rights and obligations attached to the crypto-asset

### 6.2 Publication and Updates
- Notification to competent authority before publication
- Publication on CASP website
- Modification procedures for material changes
- Withdrawal rights for holders (where applicable)

## 7. Complaint Handling (Article 71)

- Free-of-charge complaint handling procedures
- Acknowledgment within 10 business days
- Resolution within 15 working days (extendable to 35 with explanation)
- Escalation pathways to competent authorities and ADR bodies
- Complaint register and trend analysis

## 8. Record Keeping and Reporting

- Transaction records retained for minimum 5 years per Article 68
- Order records including time, price, volume, and counterparty
- Client identification and suitability records
- Suspicious activity reports
- Regulatory reporting to competent authorities per applicable RTS

**Document Control**
Version: 2.0 | Classification: Internal | Regulatory Reference: EU Regulation 2023/1114`,
        publishedAt: subDays(now, 25),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 25),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // NIS2 CYBERSECURITY MEASURES
      // ============================================
      {
        title: "NIS2 Cybersecurity Risk Management Measures",
        type: "nis2_cybersecurity",
        category: "Regulatory Compliance",
        frameworks: ["NIS2"],
        status: "published" as const,
        version: "1.2",
        owner: "Chief Information Security Officer",
        description:
          "Cybersecurity risk management measures implementing NIS2 Directive (EU) 2022/2555 Article 21 requirements for essential and important entities.",
        content: `# NIS2 Cybersecurity Risk Management Measures

## 1. Purpose and Regulatory Basis

This document implements the cybersecurity risk management measures required by Article 21 of the NIS2 Directive (EU) 2022/2555. These measures are proportionate to the risks posed to network and information systems and take into account the state of the art, relevant European and international standards, and the cost of implementation.

## 2. Applicability

Applies to all network and information systems used for the provision of services falling within the scope of NIS2. The organization has been classified as an [essential/important] entity under Annex I/II of the Directive.

## 3. Required Measures (Article 21(2))

### 3.1 Risk Analysis and Information System Security Policies
- Comprehensive risk analysis methodology incorporating threat intelligence
- Information security policies approved by management body
- Regular risk assessment cycle (annual minimum, plus event-driven)
- Risk treatment plans with defined ownership and timelines
- Management body approval and oversight per Article 20

### 3.2 Incident Handling
- Incident detection, analysis, and classification procedures
- Early warning to CSIRT within 24 hours of becoming aware of significant incident
- Incident notification to CSIRT within 72 hours with initial assessment
- Final report within 1 month of incident notification
- Intermediate reports upon CSIRT or competent authority request
- Cross-border incident coordination procedures

### 3.3 Business Continuity and Crisis Management
- Business continuity management aligned with ISO 22301
- Backup management (frequency, encryption, geographic diversity)
- Disaster recovery with defined RTO/RPO per service criticality
- Crisis management team composition and activation criteria
- Regular testing and exercises (annual minimum)

### 3.4 Supply Chain Security
- Security requirements in contracts with direct suppliers
- Assessment of overall supply chain risk including sub-supplier dependencies
- Coordinated vulnerability disclosure with suppliers
- Evaluation of supplier cybersecurity practices
- Monitoring of supply chain threat intelligence

### 3.5 Security in Network and Information System Acquisition, Development, and Maintenance
- Security requirements specification in procurement
- Secure development lifecycle (SDLC) practices
- Security testing before deployment
- Vulnerability handling and disclosure per ISO 29147/30111
- Patch management with risk-based prioritization

### 3.6 Policies and Procedures for Assessing Cybersecurity Risk Management Effectiveness
- Internal audit program for cybersecurity measures
- Key risk indicators (KRIs) and key performance indicators (KPIs)
- Penetration testing and vulnerability assessments
- Maturity assessments against recognized frameworks
- Management review of cybersecurity posture

### 3.7 Basic Cyber Hygiene Practices and Training
- Cybersecurity awareness training for all personnel
- Role-specific technical training for ICT staff
- Management body cybersecurity training per Article 20(2)
- Phishing simulation and social engineering awareness
- Secure configuration baselines and hardening standards

### 3.8 Policies and Procedures on Cryptography and Encryption
- Cryptographic controls aligned with industry standards
- Encryption requirements for data at rest and in transit
- Key management lifecycle (generation, distribution, storage, rotation, destruction)
- Certificate management and PKI governance
- Post-quantum cryptography readiness assessment

### 3.9 Human Resources Security and Access Control
- Background verification proportionate to role sensitivity
- Role-based access control (RBAC) with least privilege
- Multi-factor authentication for critical system access
- Access review and recertification (quarterly for privileged access)
- Joiners, movers, leavers (JML) process

### 3.10 Multi-Factor Authentication and Continuous Authentication
- MFA for all remote access to network and information systems
- MFA for privileged and administrative access
- Secure authentication solutions (FIDO2, hardware tokens, TOTP)
- Continuous or adaptive authentication for high-risk sessions
- Secured communication channels for authentication

## 4. Management Body Obligations (Article 20)

- Approve cybersecurity risk management measures
- Oversee implementation of these measures
- Be held accountable for non-compliance
- Undergo regular cybersecurity training
- Acquire sufficient knowledge and skills to understand ICT risks

## 5. Reporting Obligations (Article 23)

### 5.1 Significant Incident Definition
An incident is significant if it causes or is capable of causing:
- Severe operational disruption or financial loss
- Considerable material or non-material damage to other persons

### 5.2 Reporting Timeline
- Early warning: within 24 hours of awareness (indicating suspected unlawful/malicious cause)
- Incident notification: within 72 hours (initial assessment, severity, impact, IoCs)
- Intermediate report: upon request of CSIRT/competent authority
- Final report: within 1 month (detailed description, root cause, mitigation, cross-border impact)

## 6. Penalties and Enforcement

The organization acknowledges:
- Essential entities: administrative fines up to EUR 10,000,000 or 2% of annual worldwide turnover
- Important entities: administrative fines up to EUR 7,000,000 or 1.4% of annual worldwide turnover
- Personal liability of management body members for non-compliance

**Document Control**
Version: 1.2 | Classification: Internal | Regulatory Reference: EU Directive 2022/2555`,
        publishedAt: subDays(now, 20),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 20),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // PCI DSS CARDHOLDER DATA PROTECTION
      // ============================================
      {
        title: "PCI DSS Cardholder Data Protection Policy",
        type: "pci_dss_protection",
        category: "Information Security",
        frameworks: ["PCI DSS"],
        status: "published" as const,
        version: "4.0",
        owner: "Security Officer",
        description:
          "Cardholder data protection policy implementing PCI DSS v4.0 requirements for organizations that store, process, or transmit payment card data.",
        content: `# PCI DSS Cardholder Data Protection Policy

## 1. Purpose

This policy establishes the requirements for protecting cardholder data (CHD) and sensitive authentication data (SAD) in compliance with the Payment Card Industry Data Security Standard (PCI DSS) v4.0.

## 2. Scope

Applies to all systems, personnel, and processes that store, process, or transmit cardholder data, including:
- Cardholder Data Environment (CDE) systems
- Systems connected to or that could impact the CDE
- Systems used for network segmentation
- Personnel with access to the CDE

## 3. Build and Maintain a Secure Network (Requirements 1-2)

### 3.1 Network Security Controls (Requirement 1)
- Network security controls installed and maintained between all trusted and untrusted networks
- Firewall and router configurations reviewed semi-annually
- Network diagrams maintained showing all cardholder data flows
- Inbound and outbound traffic restricted to that which is necessary
- Personal firewall software on mobile devices accessing CDE

### 3.2 Secure Configurations (Requirement 2)
- Vendor-supplied defaults changed before installation on the network
- System hardening standards for all system components
- Non-console administrative access encrypted using strong cryptography
- System configuration standards for all types of system components
- Primary functions separated (one primary function per server)

## 4. Protect Account Data (Requirements 3-4)

### 4.1 Stored Account Data (Requirement 3)
- Cardholder data storage minimized to business need
- Data retention and disposal policy with quarterly review
- PAN masked when displayed (first six/last four digits maximum)
- PAN rendered unreadable anywhere it is stored (encryption, hashing, truncation, or tokenization)
- SAD not stored after authorization (even if encrypted)
- Key management procedures for cryptographic keys

### 4.2 Transmission Encryption (Requirement 4)
- Strong cryptography for CHD transmitted over open, public networks
- TLS 1.2 minimum for all cardholder data transmissions
- End-user messaging technologies never used to transmit PAN
- Certificate validation for all trusted connections

## 5. Vulnerability Management Program (Requirements 5-6)

### 5.1 Malware Protection (Requirement 5)
- Anti-malware deployed on all systems commonly affected by malware
- Anti-malware kept current and performs periodic scans
- Anti-malware logging enabled and retained per Requirement 10
- Phishing protection mechanisms for personnel

### 5.2 Secure Systems and Software (Requirement 6)
- Security patches installed within defined timeframes (critical: within 1 month)
- Custom software developed according to secure coding guidelines (OWASP Top 10)
- Web application firewall (WAF) for public-facing web applications
- Change control processes for all system component changes

## 6. Access Control (Requirements 7-9)

### 6.1 Restrict Access by Business Need (Requirement 7)
- Access limited to individuals whose job requires it
- Access control system configured to deny all unless specifically allowed
- Access rights reviewed at least semi-annually

### 6.2 Authentication (Requirement 8)
- Unique ID for every person with computer access
- Multi-factor authentication for all access into the CDE
- MFA for all non-console administrative access
- Password/passphrase requirements: minimum 12 characters, complexity requirements
- Account lockout after 10 invalid attempts

### 6.3 Physical Access (Requirement 9)
- Physical access to CDE limited with appropriate facility entry controls
- Visitor identification and access procedures
- Media physically secured and inventory maintained
- Media destruction when no longer needed (cross-cut shredding, degaussing, incineration)

## 7. Monitoring and Testing (Requirements 10-11)

### 7.1 Logging and Monitoring (Requirement 10)
- Audit trails for all access to system components and cardholder data
- Automated audit trail review using log management tools
- Time synchronization across all critical systems
- Audit log retention for at least 12 months (3 months immediately available)
- Prompt detection and alerting on security events

### 7.2 Security Testing (Requirement 11)
- Wireless access point detection quarterly
- Internal and external vulnerability scans quarterly (ASV for external)
- Penetration testing annually and after significant changes
- Change-detection mechanisms on critical files
- Intrusion detection/prevention techniques

## 8. Information Security Policy (Requirement 12)

- Information security policy maintained and disseminated to all relevant personnel
- Annual risk assessment process
- Acceptable use policies for critical technologies
- Security awareness program for all personnel
- Incident response plan tested annually
- Service provider management program

**Document Control**
Version: 4.0 | Classification: Internal | Standard Reference: PCI DSS v4.0`,
        publishedAt: subDays(now, 50),
        nextReviewDate: addMonths(now, 6),
        lastReviewedAt: subDays(now, 50),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // CCPA CONSUMER PRIVACY RIGHTS POLICY
      // ============================================
      {
        title: "CCPA/CPRA Consumer Privacy Rights Policy",
        type: "ccpa_consumer_rights",
        category: "Privacy Policy",
        frameworks: ["CCPA"],
        status: "published" as const,
        version: "3.0",
        owner: "Privacy Officer",
        description:
          "Consumer privacy rights policy implementing California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA) requirements for businesses handling California consumer personal information.",
        content: `# CCPA/CPRA Consumer Privacy Rights Policy

## 1. Purpose

This policy implements the requirements of the California Consumer Privacy Act (CCPA), as amended by the California Privacy Rights Act (CPRA), for the collection, use, retention, and sale/sharing of California consumers' personal information.

## 2. Applicability

This policy applies to the organization if it does business in California and meets any of the following thresholds:
- Annual gross revenues exceeding $25 million
- Annually buys, sells, or shares personal information of 100,000 or more consumers or households
- Derives 50% or more of annual revenues from selling or sharing consumers' personal information

## 3. Consumer Rights

### 3.1 Right to Know (Cal. Civ. Code 1798.100, 1798.110, 1798.115)
Consumers have the right to know:
- Categories of personal information collected
- Specific pieces of personal information collected
- Categories of sources from which PI is collected
- Business or commercial purpose for collecting/selling PI
- Categories of third parties with whom PI is shared
- Categories of PI sold or shared and the categories of third parties involved

### 3.2 Right to Delete (Cal. Civ. Code 1798.105)
- Consumers may request deletion of personal information collected from them
- Exceptions: completing transactions, security incident detection, exercising free speech, complying with legal obligations, internal uses reasonably aligned with consumer expectations
- Business must direct service providers to delete the information
- Response within 45 calendar days (extendable by 45 days with notice)

### 3.3 Right to Correct (Cal. Civ. Code 1798.106 - CPRA)
- Consumers may request correction of inaccurate personal information
- Business must use commercially reasonable efforts to correct information
- Response within 45 calendar days

### 3.4 Right to Opt-Out of Sale/Sharing (Cal. Civ. Code 1798.120)
- Consumers may opt out of the sale or sharing of their personal information
- "Do Not Sell or Share My Personal Information" link on website homepage
- Respect for Global Privacy Control (GPC) browser signals
- No sale of PI of consumers under 16 without affirmative authorization (under 13: parental/guardian consent)

### 3.5 Right to Limit Use of Sensitive Personal Information (Cal. Civ. Code 1798.121 - CPRA)
- Consumers may limit use of sensitive PI to purposes necessary for providing goods/services
- "Limit the Use of My Sensitive Personal Information" link on website
- Sensitive PI includes: SSN, financial account info, precise geolocation, racial/ethnic origin, communications content, genetic data, biometric data, health information, sexual orientation

### 3.6 Right to Non-Discrimination (Cal. Civ. Code 1798.125)
- No discrimination against consumers who exercise CCPA rights
- No denying goods/services, charging different prices, or providing different quality

## 4. Business Obligations

### 4.1 Notice at Collection (Cal. Civ. Code 1798.100(b))
Before or at the point of collection, inform consumers of:
- Categories of PI to be collected
- Purposes for each category
- Whether PI is sold or shared
- Length of time PI will be retained (or criteria for determining retention)

### 4.2 Privacy Policy (Cal. Civ. Code 1798.130(a)(5))
- Updated at least annually
- Accessible from the business's website homepage
- Lists consumer rights and how to exercise them
- Describes PI collected, sold, shared in preceding 12 months
- Contact information for submitting requests

### 4.3 Data Minimization (CPRA Addition)
- Collection limited to what is reasonably necessary and proportionate for the disclosed purpose
- PI not retained longer than reasonably necessary for the disclosed purpose
- No use of PI for purposes materially different from disclosed purposes without additional notice

### 4.4 Service Provider and Contractor Agreements
- Written contracts restricting use of PI to specified business purposes
- Prohibition on selling or sharing PI received from the business
- Obligation to comply with CCPA requirements
- Right to audit and remediate non-compliance

## 5. Request Processing

### 5.1 Verification
- Reasonable methods to verify identity of requestor
- Two-factor verification for sensitive PI requests or deletion requests
- Authorized agent verification (written permission + consumer identity verification)

### 5.2 Response Timelines
- Acknowledge receipt within 10 business days
- Respond to request within 45 calendar days of receipt
- Extension of up to 45 additional calendar days with consumer notification
- Provide information for the 12-month period preceding the request

### 5.3 Delivery Methods
- Provide information in a portable and readily usable format
- Mail or electronic delivery at consumer's option
- Free of charge (unless requests are manifestly unfounded or excessive)

## 6. Data Processing Agreements

- Contracts with service providers include CCPA-required terms
- Annual assessment of service provider compliance
- Vendor due diligence for California consumer data handling

## 7. Enforcement and Penalties

- California Privacy Protection Agency (CPPA) enforcement
- Administrative fines: up to $2,500 per violation, $7,500 per intentional violation or violation involving minors
- Private right of action for data breaches: $100-$750 per consumer per incident (or actual damages)
- 30-day cure period for violations identified by CPPA

**Document Control**
Version: 3.0 | Classification: Public-Facing | Regulatory Reference: Cal. Civ. Code 1798.100-1798.199.100`,
        publishedAt: subDays(now, 30),
        nextReviewDate: addMonths(now, 9),
        lastReviewedAt: subDays(now, 30),
        reviewFrequencyMonths: 12,
      },

      // ============================================
      // AI GOVERNANCE & ALGORITHMIC ACCOUNTABILITY
      // ============================================
      {
        title: "AI Governance and Algorithmic Accountability Policy",
        type: "ai_governance",
        category: "Information Security",
        frameworks: ["ISO 27001", "SOC 2"],
        status: "published" as const,
        version: "1.5",
        owner: "Chief Technology Officer",
        description:
          "Governance framework for the responsible development, deployment, and monitoring of AI and algorithmic systems, including automated compliance decision-making.",
        content: `# AI Governance and Algorithmic Accountability Policy

## 1. Purpose

This policy establishes the governance framework for the responsible use of artificial intelligence (AI) and algorithmic systems across the organization, with particular focus on AI-assisted compliance automation, risk scoring, and decision-making.

## 2. Scope

Applies to all AI and algorithmic systems that:
- Process personal data or make decisions affecting individuals
- Perform automated compliance assessments or risk scoring
- Generate regulatory reports or audit evidence
- Provide recommendations for human decision-makers
- Interact with customers, partners, or regulators

## 3. AI Governance Structure

### 3.1 AI Governance Committee
- Composition: CTO, CISO, Privacy Officer, Legal Counsel, Ethics Advisor
- Meets quarterly to review AI system inventory and risk assessments
- Approves deployment of new AI systems or significant model changes
- Reviews incident reports involving AI-related errors or bias

### 3.2 AI Risk Classification
| Risk Level | Definition | Examples | Controls |
|---|---|---|---|
| **Minimal** | No decision-making impact | Search, content formatting | Standard monitoring |
| **Limited** | Advisory outputs, human review | Document summarization, compliance suggestions | Transparency, logging |
| **High** | Significant impact on compliance posture | Risk scoring, control assessment automation | Impact assessment, bias testing, human oversight |
| **Critical** | Direct regulatory or legal consequences | Automated breach determination, DSAR auto-processing | Full impact assessment, mandatory human review, audit trail |

## 4. Responsible AI Principles

### 4.1 Transparency
- AI-generated outputs clearly labeled as such
- Model methodology documentation for compliance-critical AI systems
- Explainability requirements proportionate to risk level
- Users informed when interacting with AI-generated content or decisions

### 4.2 Fairness and Non-Discrimination
- Bias testing before deployment and at regular intervals
- Protected characteristic monitoring in training data and outputs
- Disparate impact analysis for risk scoring and decision systems
- Remediation procedures for identified bias

### 4.3 Accountability
- Named owner for each AI system in the AI registry
- Clear escalation path for AI-related concerns
- Incident classification for AI errors with regulatory impact
- Annual review of AI system performance and compliance alignment

### 4.4 Privacy by Design
- Data minimization in AI training and inference
- Anonymization and pseudonymization of training data
- Purpose limitation for AI data processing
- Data subject rights supported (right to explanation, right to human review)

## 5. AI System Lifecycle

### 5.1 Design and Development
- Requirements documentation including ethical considerations
- Training data governance (provenance, bias assessment, consent)
- Model validation against defined accuracy and fairness thresholds
- Security review of AI components (adversarial robustness, data poisoning resistance)

### 5.2 Testing and Validation
- Functional testing against business requirements
- Bias and fairness testing across demographic groups
- Performance benchmarking against established baselines
- Red team testing for adversarial scenarios
- Regulatory compliance validation

### 5.3 Deployment
- Staged rollout with monitoring checkpoints
- A/B testing where appropriate
- Rollback procedures documented
- User training on AI system capabilities and limitations

### 5.4 Monitoring and Maintenance
- Continuous performance monitoring (accuracy drift, distribution shift)
- Quarterly model revalidation
- Incident tracking for AI-related errors
- Feedback loops for continuous improvement

## 6. Compliance-Specific AI Controls

### 6.1 AI-Assisted Compliance Decisions
- All compliance decisions with regulatory impact require human review
- AI recommendations documented with confidence scores and reasoning
- Override capability for all AI-generated assessments
- Audit trail linking AI recommendation to final human decision

### 6.2 AI-Generated Evidence
- AI-generated compliance evidence clearly tagged with generation method
- Validation procedures for AI-summarized audit evidence
- Prohibited: presenting AI-generated content as human-authored attestations
- Auditor notification of AI involvement in evidence preparation

### 6.3 Regulatory Reporting
- AI-assisted report generation with mandatory human review
- Source data verification for AI-aggregated metrics
- Accuracy validation for AI-generated regulatory calculations
- Version control for AI models used in regulatory reporting

## 7. Third-Party AI Systems

- Vendor AI risk assessment before procurement
- Contractual requirements for transparency, data handling, and liability
- Regular vendor AI system audits
- Exit strategy for critical third-party AI dependencies

## 8. EU AI Act Alignment

This policy is designed to align with the EU AI Act (Regulation 2024/1689) risk-based approach, including documentation, transparency, and human oversight requirements applicable to high-risk AI systems.

**Document Control**
Version: 1.5 | Classification: Internal | Review Cycle: Semi-Annual`,
        publishedAt: subDays(now, 15),
        nextReviewDate: addMonths(now, 4),
        lastReviewedAt: subDays(now, 15),
        reviewFrequencyMonths: 6,
      },
    ];

    // Create all policy documents
    let createdCount = 0;
    let errorCount = 0;

    for (const policy of policyDocuments) {
      try {
        const created = await storage.createPolicy({
          title: policy.title,
          type: policy.type,
          category: policy.category,
          frameworks: policy.frameworks,
          status: policy.status,
          version: policy.version,
          owner: policy.owner,
          description: policy.description,
          content: policy.content,
          publishedAt: policy.publishedAt,
          nextReviewDate: policy.nextReviewDate,
          lastReviewedAt: policy.lastReviewedAt,
          reviewFrequencyMonths: policy.reviewFrequencyMonths,
        });
        logger.info(
          `  ✓ Created policy: ${created.title} (${created.status}, v${created.version})`,
        );
        createdCount++;
      } catch (error) {
        logger.error(`  ✗ Failed to create policy: ${policy.title}`, error);
        errorCount++;
      }
    }

    // Summary statistics
    const publishedCount = policyDocuments.filter((p) => p.status === "published").length;
    const draftCount = policyDocuments.filter((p) => p.status === "draft").length;
    const reviewCount = policyDocuments.filter((p) => p.status === "under_review").length;

    const frameworkCounts: Record<string, number> = {};
    policyDocuments.forEach((p) => {
      p.frameworks.forEach((f) => {
        frameworkCounts[f] = (frameworkCounts[f] || 0) + 1;
      });
    });

    const categoryCounts: Record<string, number> = {};
    policyDocuments.forEach((p) => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    });

    logger.info(`
✅ Policy documents seeded successfully!

Summary:
- Total policies created: ${createdCount}
- Errors: ${errorCount}

Status Distribution:
  • Published: ${publishedCount}
  • Under Review: ${reviewCount}
  • Draft: ${draftCount}

Framework Coverage:
${Object.entries(frameworkCounts)
  .map(([f, c]) => `  • ${f}: ${c}`)
  .join("\n")}

Category Coverage:
${Object.entries(categoryCounts)
  .map(([c, n]) => `  • ${c}: ${n}`)
  .join("\n")}
`);

    return {
      success: true,
      created: createdCount,
      errors: errorCount,
      total: policyDocuments.length,
    };
  } catch (error) {
    logger.error("❌ Error seeding policy documents:", error);
    throw error;
  }
}
