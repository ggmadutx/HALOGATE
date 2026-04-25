# Halogate Security and Privacy Posture

**Document Version:** 1.0  
**Effective Date:** January 1, 2026  
**Last Reviewed:** January 1, 2026  
**Classification:** External - Shareable with Customers, Partners, and Regulators

---

## Executive Summary

Halogate is an enterprise privacy compliance platform designed for Web3, blockchain, and traditional organizations. This document outlines our comprehensive security controls, privacy practices, data handling procedures, and regulatory compliance posture to provide transparency to customers, partners, and regulatory authorities.

**Company:** Halogate  
**Primary Service:** Privacy Compliance Platform (SaaS)  
**Data Processing Role:** Data Processor (on behalf of customer organizations)

---

## Table of Contents

1. [Security & Compliance Roadmap](#1-security--compliance-roadmap)
2. [Third-Party Validation](#2-third-party-validation)
3. [Shared Responsibility Model](#3-shared-responsibility-model)
4. [Governance and Compliance Framework](#4-governance-and-compliance-framework)
5. [Data Protection and Privacy](#5-data-protection-and-privacy)
6. [Technical Security Controls](#6-technical-security-controls)
7. [Access Management](#7-access-management)
8. [Infrastructure Security](#8-infrastructure-security)
9. [Data Processing and Subprocessors](#9-data-processing-and-subprocessors)
10. [Incident Response](#10-incident-response)
11. [Business Continuity](#11-business-continuity)
12. [Employee Security](#12-employee-security)
13. [Customer Responsibilities](#13-customer-responsibilities)
14. [Compliance Status](#14-compliance-status)
15. [Contact Information](#15-contact-information)

---

## 1. Security & Compliance Roadmap

**Our Commitment:** As a startup, we're transparent about where we are in our security journey. We've architected our platform to meet enterprise security requirements from day one, and we're actively pursuing formal certifications. We're currently completing SIG Lite and CSA STAR Level 1 assessments (target: end of February 2026).

**Updated:** January 2026

### Planned Initiatives

| Initiative                            | Status      | Target Date | Description                                                 |
| ------------------------------------- | ----------- | ----------- | ----------------------------------------------------------- |
| **Continuous Vulnerability Scanning** | In Progress | Q1 2026     | Automated vulnerability detection and monitoring            |
| **CSA STAR Level 1 Self-Assessment**  | In Progress | Q1 2026     | Cloud Security Alliance CAIQ self-assessment questionnaire  |
| **Independent Penetration Test**      | Planned     | Q2 2026     | Third-party security assessment by certified firm           |
| **SOC 2 Type I Audit**                | Planned     | Q3 2026     | Point-in-time assessment of security controls               |
| **SOC 2 Type II Audit**               | Planned     | Q1 2027     | Operational effectiveness over 6-12 month period            |
| **ISO 27001 Certification**           | Planned     | Q2 2027     | International information security management certification |

_Timeline is subject to change based on business priorities. For the latest status, contact security@halogate.io_

---

## 2. Third-Party Validation

Independent security assessments and continuous monitoring.

### Penetration Testing - _Planned Q2 2026_

Independent penetration test by a certified third-party security firm. Executive summary will be available to customers under NDA upon completion.

- **Scope:** Web application, API, infrastructure
- **Standard:** OWASP Top 10, PTES methodology
- **Firm:** To be announced

### Vulnerability Scanning - _In Progress_

Continuous automated vulnerability detection across our infrastructure and application layers.

- **Frequency:** Continuous / Weekly reports
- **Coverage:** CVSS-rated vulnerabilities
- **SLA:** Critical: 24h, High: 7 days, Medium: 30 days

### Security Questionnaires - _In Progress_

Currently completing standard security questionnaires for enterprise customers.

- **SIG Lite:** In progress (Target: January 15, 2026)
- **VSA:** In progress (Target: January 15, 2026)
- **Custom:** Completed within 5 business days

### CSA STAR Assessment - _In Progress_

Currently completing Cloud Security Alliance STAR Level 1 self-assessment based on the Consensus Assessments Initiative Questionnaire (CAIQ). Target completion: February 28, 2026.

- **Standard:** CSA CCM v4
- **Publication:** CSA STAR Registry
- **Renewal:** Annual

**Request Documentation:** Enterprise customers can request penetration test executive summaries, vulnerability scan reports, and completed security questionnaires by contacting security@halogate.io

---

## 3. Shared Responsibility Model

Understanding who is responsible for what in our cloud-hosted architecture.

Halogate operates on managed cloud infrastructure. Security is a shared responsibility between Halogate (application layer) and our infrastructure providers (platform layer).

### Security Responsibility Matrix

| Security Domain             | Halogate Responsibility                                                                           | Provider Responsibility                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Application Security**    | **Halogate Owns:** Code security, authentication, authorization, input validation, business logic | N/A                                                                             |
| **Data Encryption**         | **Halogate Owns:** Application-level encryption, key management for crypto-shredding              | **Platform Owns:** Database encryption at rest, TLS termination                 |
| **Infrastructure Security** | N/A                                                                                               | **Platform Owns:** Physical security, network security, hypervisor, OS patching |
| **Availability**            | **Halogate Owns:** Application uptime, error handling, graceful degradation                       | **Platform Owns:** Platform uptime, infrastructure redundancy                   |
| **Backups**                 | **Halogate Owns:** Backup verification, retention policies, recovery testing                      | **Platform Owns:** Automated database backups, point-in-time recovery           |

### Platform Infrastructure Security

Our core infrastructure is powered by enterprise-grade managed cloud providers. We operate in a hardened, containerized environment with high availability and automated disaster recovery.

**Application Tier**

- Containerized, isolated workloads with automated scaling
- Hardened runtime environment with continuous monitoring

**Data Tier**

- Managed PostgreSQL with automatic backups and encryption
- Point-in-time recovery and high availability

---

## 4. Governance and Compliance Framework

### 13.1 Organizational Security Structure

Halogate is a sole proprietorship based in Dallas, Texas. As an early-stage business, roles are combined and handled by the owner.

| Function         | Responsibility                                                      |
| ---------------- | ------------------------------------------------------------------- |
| Privacy Lead     | Privacy compliance oversight, DSAR handling, regulatory liaison     |
| Security Lead    | Security program management, risk assessment, incident response     |
| Engineering Lead | Secure development practices, code review, vulnerability management |

### 13.2 Framework Alignment

Halogate's security and privacy program is **designed and architected** to align with the following frameworks. Note: Formal certification audits are planned but not yet completed.

**Security Standards (Architected to Meet):**

- SOC 2 Type II (Trust Services Criteria) - _Audit planned_
- ISO 27001:2022 (Information Security Management) - _Certification planned_
- NIST Cybersecurity Framework (CSF) - _Used as guidance_
- CIS Controls v8 - _Used as guidance_

**Privacy Regulations (Compliance Supported):**

- GDPR (EU General Data Protection Regulation)
- CCPA/CPRA (California Consumer Privacy Act)
- LGPD (Brazil General Data Protection Law)
- PIPEDA (Canada Personal Information Protection)

**Industry-Specific (Compliance Tools Provided):**

- MiCA (EU Markets in Crypto-Assets Regulation)
- DORA (Digital Operational Resilience Act)
- VASP Requirements (Virtual Asset Service Provider)
- FATF Travel Rule Compliance

### 1.3 Policy Framework

Our information security program includes the following policy areas:

| Policy Area          | Purpose                     | Status      |
| -------------------- | --------------------------- | ----------- |
| Information Security | Overall security governance | Implemented |
| Data Protection      | Privacy and data handling   | Implemented |
| Access Control       | User access management      | Implemented |
| Incident Response    | Security incident handling  | Implemented |
| Data Retention       | Data lifecycle management   | Implemented |

**Note:** As an early-stage company, policies are maintained and reviewed as needed. Formal annual review cycles will be established as part of SOC 2 preparation.

---

## 5. Data Protection and Privacy

### 14.1 Data Classification

Halogate operates a four-tier data classification system:

| Classification   | Description                     | Examples                                 | Controls             |
| ---------------- | ------------------------------- | ---------------------------------------- | -------------------- |
| **Public**       | Non-sensitive, freely shareable | Marketing content, public documentation  | Standard access      |
| **Internal**     | Business operational data       | Process documentation, metrics           | Employee access only |
| **Confidential** | Sensitive business data         | Customer configurations, compliance data | Role-based access    |
| **Restricted**   | Highest sensitivity             | Encryption keys, credentials, PII        | Strict need-to-know  |

### 14.2 Data We Process

**On Behalf of Customers (Processor Role):**

| Data Category      | Description                     | Legal Basis          | Retention                  |
| ------------------ | ------------------------------- | -------------------- | -------------------------- |
| User Account Data  | Names, emails, roles            | Contract performance | Account lifetime + 30 days |
| Compliance Records | Policies, assessments, controls | Contract performance | Customer-defined           |
| DSAR Requests      | Subject access request details  | Legal obligation     | 3 years post-completion    |
| Audit Logs         | System activity records         | Legitimate interest  | 7 years                    |
| Consent Records    | User consent preferences        | Legal obligation     | 7 years post-withdrawal    |

**For Our Own Purposes (Controller Role):**

| Data Category         | Description                | Legal Basis          | Retention                  |
| --------------------- | -------------------------- | -------------------- | -------------------------- |
| Customer Contact Info | Billing contacts, admins   | Contract performance | Account lifetime + 7 years |
| Usage Analytics       | Feature usage, performance | Legitimate interest  | 2 years (aggregated)       |
| Support Tickets       | Issue reports, resolutions | Contract performance | 3 years                    |

### 14.3 Data Subject Rights

We support the following data subject rights for end-users:

| Right            | Description                            | Response Time |
| ---------------- | -------------------------------------- | ------------- |
| Access           | Copy of personal data processed        | 30 days       |
| Rectification    | Correction of inaccurate data          | 30 days       |
| Erasure          | Deletion of personal data              | 30 days       |
| Portability      | Data export in machine-readable format | 30 days       |
| Restriction      | Limit processing of data               | 30 days       |
| Objection        | Object to specific processing          | 30 days       |
| Withdraw Consent | Revoke previously given consent        | Immediate     |

**DSAR Handling:** Requests are managed through our DSAR Management system with automated tracking, deadline monitoring, and audit trails.

### 14.4 Privacy by Design

Our product development follows Privacy by Design principles:

1. **Proactive Prevention** - Privacy embedded in system design
2. **Default Settings** - Privacy-protective settings out of the box
3. **Embedded Privacy** - Privacy integral to system architecture
4. **Full Functionality** - No privacy/security trade-offs
5. **End-to-End Security** - Protection throughout data lifecycle
6. **Transparency** - Clear, visible privacy practices
7. **User-Centric** - Respect for user privacy preferences

### 14.5 Crypto-Shredding Capability

For blockchain and Web3 customers, we provide cryptographic data destruction:

- **AES-256-GCM** encryption of sensitive data
- **Key destruction** with verifiable proof (destruction certificates)
- **Merkle tree audit trails** for regulatory evidence
- **HSM-backed** key management (AWS KMS)
- **Recovery challenge tests** to verify destruction completeness

---

## 6. Technical Security Controls

### 15.1 Encryption

| Data State | Standard | Implementation                                              |
| ---------- | -------- | ----------------------------------------------------------- |
| In Transit | TLS      | HTTPS enforced by platform infrastructure                   |
| At Rest    | AES-256  | Database encryption (enforced at infrastructure layer)      |
| Backups    | AES-256  | Encrypted backup storage (enforced at infrastructure layer) |
| Keys       | AWS KMS  | Used for crypto-shredding feature key management            |

**Note:** Infrastructure encryption is provided by our hardened platform and database infrastructure. Application-level encryption (crypto-shredding) uses AWS KMS.

### 15.2 Application Security

| Control             | Implementation                                 |
| ------------------- | ---------------------------------------------- |
| Secure SDLC         | Security integrated into development lifecycle |
| Code Review         | Mandatory peer review for all changes          |
| Static Analysis     | Automated code scanning pre-deployment         |
| Dependency Scanning | Continuous monitoring for vulnerable packages  |
| Input Validation    | Zod schema validation on all inputs            |
| Output Encoding     | Prevention of injection attacks                |
| Session Management  | Secure token handling with expiration          |
| Rate Limiting       | API throttling to prevent abuse                |

### 15.3 Monitoring and Logging

| Capability       | Implementation                          | Purpose                           |
| ---------------- | --------------------------------------- | --------------------------------- |
| Application Logs | Console logging, structured format      | Debugging, performance monitoring |
| Audit Logs       | Database-persisted activity records     | Compliance evidence, user actions |
| Platform Events  | Real-time event system (26 event types) | Cross-feature synchronization     |

**Logged Events Include:**

- Authentication attempts (success/failure)
- Administrative actions
- API calls (method, endpoint, response code)
- Compliance-related events (DSAR, policy, consent)
- Health score changes

**Note:** Log retention is subject to hosting platform capabilities. Production deployments should implement centralized logging for extended retention.

### 15.4 Vulnerability Management

| Activity             | Status      | Scope                            |
| -------------------- | ----------- | -------------------------------- |
| Dependency Scanning  | Implemented | Package vulnerability monitoring |
| Code Review          | Implemented | All code changes                 |
| Penetration Testing  | Planned     | Full application stack           |
| Security Assessments | Planned     | Risk-based evaluation            |

**Note:** As an early-stage company, formal penetration testing and third-party security assessments are planned as part of our SOC 2 readiness program.

---

## 7. Access Management

### 13.1 Authentication

| Control                     | Implementation                    |
| --------------------------- | --------------------------------- |
| Identity Provider           | Platform Identity Provider (OIDC) |
| Multi-Factor Authentication | Supported via IdP                 |
| Single Sign-On              | OIDC-compliant SSO                |
| Session Timeout             | 24 hours inactive                 |
| Password Requirements       | Managed by identity provider      |

### 13.2 Authorization Model

**Role-Based Access Control (RBAC):**

| Role               | Description                | Access Level             |
| ------------------ | -------------------------- | ------------------------ |
| Organization Admin | Primary customer contact   | Full organization access |
| Compliance Officer | Day-to-day compliance work | Operational access       |
| Auditor            | Review and audit functions | Read-only access         |
| Viewer             | Basic access               | Dashboard viewing only   |

**Principle of Least Privilege:**

- Users granted minimum permissions needed
- Regular access reviews (quarterly)
- Automated provisioning/deprovisioning

### 13.3 Multi-Tenancy Isolation

| Control                 | Implementation                  |
| ----------------------- | ------------------------------- |
| Data Segregation        | Tenant ID on all data records   |
| Query Filtering         | Automatic tenant scoping        |
| Cross-Tenant Prevention | API-level isolation enforcement |
| Audit Trails            | Per-tenant activity logging     |

---

## 8. Infrastructure Security

### 14.1 Hosting Environment

| Component           | Provider           | Security Measures                    |
| ------------------- | ------------------ | ------------------------------------ |
| Application Hosting | Managed Platform   | Containerized, isolated workloads    |
| Database            | Managed PostgreSQL | Encrypted at rest, automated backups |
| Key Management      | AWS KMS            | Used for crypto-shredding keys       |

**Note:** Infrastructure security controls (firewalls, DDoS protection, network segmentation) are provided and managed by our hardened hosting infrastructure. We inherit their security posture for infrastructure-level controls.

### 14.2 Network Security

Network security is primarily provided by our hosting infrastructure:

| Control             | Provider                |
| ------------------- | ----------------------- |
| Firewall            | Platform Infrastructure |
| HTTPS Enforcement   | Platform default        |
| Container Isolation | Isolated workloads      |

### 14.3 Production Environment

| Control                           | Status                    |
| --------------------------------- | ------------------------- |
| Development/Production Separation | Enforced                  |
| Infrastructure as Code            | Version controlled        |
| Change Management                 | Approved deployments only |
| Rollback Capability               | Automatic checkpoints     |

---

## 9. Data Processing and Subprocessors

### 15.1 Data Processing Agreement

Halogate enters into Data Processing Agreements (DPAs) with all customers that include:

- Processing purposes and instructions
- Security measures and obligations
- Subprocessor approval process
- Data breach notification (72 hours)
- Data deletion upon termination
- Audit rights

### 15.2 Current Subprocessors

| Subprocessor            | Purpose                        | Location      | Data Processed                     |
| ----------------------- | ------------------------------ | ------------- | ---------------------------------- |
| Infrastructure Provider | Application hosting            | United States | Application data, session data     |
| Database Provider       | Database hosting               | United States | Customer data, compliance records  |
| Amazon Web Services     | Key management (KMS)           | United States | Encryption key references only     |
| OpenAI                  | AI-powered document generation | United States | Template prompts (no customer PII) |

**Note:** This list is current as of the document date. Updates will be communicated per section 6.3.

### 15.3 Subprocessor Change Notification

- **Notice Period:** 30 days advance notice
- **Objection Right:** Customers may object with reasonable grounds
- **Communication:** Via email to organization admin

### 15.4 Cross-Border Data Transfers

| Mechanism                           | Applicable Regions |
| ----------------------------------- | ------------------ |
| Standard Contractual Clauses (SCCs) | EU to US transfers |
| UK Addendum                         | UK to US transfers |
| Data Processing Agreements          | All regions        |

**Data Residency:** Currently US-based. Contact us for regional requirements.

---

## 10. Incident Response

### 13.1 Incident Classification

| Severity | Description                            | Response Time | Escalation       |
| -------- | -------------------------------------- | ------------- | ---------------- |
| Critical | Data breach, system compromise         | Immediate     | Executive team   |
| High     | Service outage, security vulnerability | 1 hour        | Security lead    |
| Medium   | Degraded service, potential risk       | 4 hours       | Engineering lead |
| Low      | Minor issues, no data impact           | 24 hours      | Support team     |

### 13.2 Breach Notification

| Notification            | Timeline  | Recipient            |
| ----------------------- | --------- | -------------------- |
| Internal Detection      | Immediate | Security team        |
| Executive Notification  | 4 hours   | Leadership           |
| Customer Notification   | 72 hours  | Affected customers   |
| Regulatory Notification | 72 hours  | Relevant DPAs (GDPR) |

### 13.3 Post-Incident Review

Following any significant incident:

- Root cause analysis conducted
- Lessons learned documented
- Preventive measures implemented
- Post-incident review shared with affected parties

---

## 11. Business Continuity

### 14.1 Availability Commitment

| Metric                         | Target      | Notes                               |
| ------------------------------ | ----------- | ----------------------------------- |
| Uptime Goal                    | Best effort | Dependent on hosting provider SLAs  |
| RPO (Recovery Point Objective) | Same day    | Database provider automated backups |
| RTO (Recovery Time Objective)  | Same day    | Redeployment from source control    |

**Note:** Formal SLAs with guaranteed uptime percentages will be offered with Enterprise tier subscriptions. Current availability is subject to Replit and Neon platform availability.

### 14.2 Disaster Recovery

| Capability             | Implementation              |
| ---------------------- | --------------------------- |
| Database Backups       | Automated, encrypted, daily |
| Point-in-Time Recovery | 7-day window                |
| Geographic Redundancy  | Multi-region capable        |
| Failover Procedures    | Documented and tested       |

### 14.3 Business Continuity Testing

| Activity                    | Frequency   |
| --------------------------- | ----------- |
| Backup Restoration Tests    | Quarterly   |
| Failover Drills             | Annual      |
| Incident Response Exercises | Quarterly   |
| Tabletop Exercises          | Semi-annual |

---

## 12. Employee Security

### 15.1 Personnel Security

| Control                    | Status                        |
| -------------------------- | ----------------------------- |
| Confidentiality Agreements | Required for all team members |
| Security Awareness         | Ongoing education             |
| Access Reviews             | Performed regularly           |

**Note:** As a small team, we maintain close oversight of all access and security practices. Formal training programs will scale with team growth.

### 15.2 Access Management

| Event       | Action                          | Timeline  |
| ----------- | ------------------------------- | --------- |
| Onboarding  | Role-appropriate access granted | Day 1     |
| Role Change | Access reviewed and adjusted    | Same day  |
| Termination | All access revoked              | Immediate |

### 15.3 Secure Development Training

Developers receive training on:

- OWASP Top 10 vulnerabilities
- Secure coding practices
- Privacy-preserving design
- Blockchain-specific security

---

## 13. Customer Responsibilities

As a shared responsibility model, customers are responsible for:

### 13.1 Account Security

- Maintaining secure administrator credentials
- Enabling MFA where available
- Managing user access within their organization
- Promptly revoking access for departed employees

### 13.2 Data Management

- Classifying data according to sensitivity
- Ensuring lawful basis for data processing
- Configuring retention periods appropriately
- Responding to data subject requests

### 13.3 Compliance Configuration

- Selecting applicable regulatory frameworks
- Customizing policies for their jurisdiction
- Maintaining accurate compliance records
- Providing evidence for audits

### 13.4 Integration Security

- Securing API keys and credentials
- Validating webhook authenticity
- Monitoring integration logs
- Reporting suspected security issues

---

## 14. Compliance Status

### 14.1 Security & Compliance Roadmap

**Our Commitment:** As a startup, we're transparent about where we are in our security journey. We've architected our platform to meet enterprise security requirements from day one, and we're actively pursuing formal certifications. We're currently completing SIG Lite and CSA STAR Level 1 assessments (target: end of February 2026).

**Updated:** January 2026

| Initiative                            | Status      | Target Date      | Description                                                 |
| ------------------------------------- | ----------- | ---------------- | ----------------------------------------------------------- |
| **Continuous Vulnerability Scanning** | In Progress | Q1 2026          | Automated vulnerability detection and monitoring            |
| **CSA STAR Level 1 Self-Assessment**  | In Progress | Q1 2026          | Cloud Security Alliance CAIQ self-assessment questionnaire  |
| **SIG Lite / VSA Questionnaires**     | In Progress | January 15, 2026 | Standard enterprise security questionnaires                 |
| **Independent Penetration Test**      | Planned     | Q2 2026          | Third-party security assessment by certified firm           |
| **SOC 2 Type I Audit**                | Planned     | Q3 2026          | Point-in-time assessment of security controls               |
| **SOC 2 Type II Audit**               | Planned     | Q1 2027          | Operational effectiveness over 6-12 month period            |
| **ISO 27001 Certification**           | Planned     | Q2 2027          | International information security management certification |

_Timeline is subject to change based on business priorities. For the latest status, contact security@halogate.io_

### 14.2 Halogate's Own Compliance Status

**⚠️ Honest Disclosure:** Halogate is a startup. We have architected our platform to meet enterprise security requirements, but we do not yet hold formal SOC 2 or ISO 27001 certifications. We are transparent about this and are actively pursuing certifications on the roadmap above.

| Framework            | Status      | Target Date | Notes                                                            |
| -------------------- | ----------- | ----------- | ---------------------------------------------------------------- |
| **SOC 2 Type I**     | Architected | Q3 2026     | Controls designed; audit engagement planned                      |
| **SOC 2 Type II**    | Planned     | Q1 2027     | Following successful Type I completion                           |
| **ISO 27001**        | Planned     | Q2 2027     | ISMS designed; formal certification to follow SOC 2              |
| **CSA STAR Level 1** | In Progress | Q1 2026     | Self-assessment questionnaire (CAIQ) - Target: February 28, 2026 |
| **Penetration Test** | Planned     | Q2 2026     | Third-party security assessment                                  |

### 14.3 Customer Compliance Capabilities

Frameworks and regulations that Halogate helps customers achieve compliance with:

| Framework       | Platform Capability | Notes                                              |
| --------------- | ------------------- | -------------------------------------------------- |
| **SOC 2**       | Full Support        | Controls library, evidence collection, audit prep  |
| **ISO 27001**   | Full Support        | ISMS templates, control mapping, gap analysis      |
| **GDPR**        | Full Support        | DSAR automation, consent management, DPA templates |
| **CCPA/CPRA**   | Full Support        | Consumer rights management, disclosure tools       |
| **MiCA**        | Blockchain-Native   | Authorization readiness, whitepaper requirements   |
| **DORA**        | Blockchain-Native   | ICT risk management, resilience testing            |
| **Travel Rule** | Blockchain-Native   | IVMS101 messaging, counterparty verification       |

**Important:** Halogate provides tools to help customers achieve compliance with the above frameworks. We do not claim that using our platform automatically makes customers compliant. Compliance requires customer action and is a shared responsibility. Our platform supports 21 frameworks with 2,336 pre-built controls.

### 14.4 Evidence Available Upon Request

- Completed security questionnaires (SIG Lite, CAIQ - available Q1 2026)
- Architecture documentation
- Data Processing Agreement template
- Platform security overview
- Subprocessor list
- Penetration test executive summary (available Q2 2026 under NDA)
- SOC 2 reports (available Q3 2026+ under NDA)

### 14.5 Audit Rights

Customers with appropriate contractual provisions may:

- Request security documentation
- Review subprocessor information
- Ask questions about our security practices

---

## 15. Contact Information

### 15.1 Security and Privacy Contacts

| Purpose                 | Contact              |
| ----------------------- | -------------------- |
| Security Issues         | security@halogate.io |
| Privacy Inquiries       | privacy@halogate.io  |
| Data Protection Officer | dpo@halogate.io      |
| General Support         | support@halogate.io  |

### 15.2 Reporting Security Vulnerabilities

We welcome responsible disclosure of security vulnerabilities:

- **Email:** security@halogate.io
- **Response Time:** Acknowledgment within 48 hours
- **Scope:** Application security, infrastructure, APIs

### 15.3 Data Subject Requests

For personal data inquiries:

- **Email:** privacy@halogate.io
- **Response Time:** 30 days
- **Required Information:** Name, email, organization (if applicable)

---

## Document Control

| Version | Date            | Author        | Changes         |
| ------- | --------------- | ------------- | --------------- |
| 1.0     | January 1, 2026 | Security Team | Initial release |

**Review Schedule:** This document is reviewed quarterly and updated as needed.

**Distribution:** This document may be shared with customers, prospects, partners, and regulatory authorities.

---

_Halogate is committed to protecting the data entrusted to us. For questions about this document or our security practices, please contact security@halogate.io._
