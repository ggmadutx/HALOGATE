import { db } from "../server/db";
import { sql } from "drizzle-orm";

const ISP_CONTENT = `# HALOGATE Information Security Policy

**Document ID:** ISP-001
**Version:** 2.0
**Classification:** Internal
**Effective Date:** February 19, 2026
**Next Review Date:** February 19, 2027
**Framework Alignment:** ISO 27001:2022, SOC 2 Type II

---

## 1. PURPOSE AND SCOPE

### 1.1 Purpose
This Information Security Policy establishes the framework for protecting HALOGATE's information assets, ensuring confidentiality, integrity, and availability of all data processed, stored, and transmitted across our blockchain privacy compliance platform. This policy is aligned with ISO 27001:2022 Information Security Management System (ISMS) requirements and SOC 2 Trust Services Criteria.

### 1.2 Scope
This policy applies to:
- All HALOGATE employees, contractors, consultants, and temporary staff
- All information systems, applications, and infrastructure operated by HALOGATE
- All data processed on behalf of clients including personal data, blockchain transaction data, and compliance records
- Third-party service providers and vendors with access to HALOGATE systems
- All physical and virtual environments where HALOGATE data is processed or stored

### 1.3 Regulatory Context
HALOGATE operates in the intersection of blockchain technology and data privacy compliance. This policy addresses requirements from:
- ISO 27001:2022 (Annex A controls)
- SOC 2 Type II (Trust Services Criteria: Security, Availability, Processing Integrity, Confidentiality, Privacy)
- GDPR (General Data Protection Regulation)
- CCPA/CPRA (California Consumer Privacy Rights Act)
- MiCA (Markets in Crypto-Assets Regulation)

---

## 2. INFORMATION SECURITY PRINCIPLES

### 2.1 Core Principles
1. **Confidentiality**: Information shall be accessible only to authorized individuals
2. **Integrity**: Information shall be accurate, complete, and protected from unauthorized modification
3. **Availability**: Information and systems shall be available when needed by authorized users
4. **Defense in Depth**: Multiple layers of security controls shall protect critical assets
5. **Least Privilege**: Access rights shall be limited to the minimum necessary for job functions
6. **Privacy by Design**: Privacy considerations shall be embedded into all system designs and business processes

### 2.2 Risk-Based Approach
Security controls shall be implemented based on risk assessments that consider:
- Asset value and sensitivity classification
- Threat landscape including blockchain-specific threats
- Vulnerability exposure
- Business impact analysis
- Regulatory requirements

---

## 3. ORGANIZATIONAL SECURITY STRUCTURE

### 3.1 Information Security Governance
- **Chief Executive Officer (CEO)**: Ultimate accountability for information security
- **Chief Information Security Officer (CISO)**: Operational responsibility for ISMS implementation
- **Data Protection Officer (DPO)**: Privacy compliance oversight and regulatory liaison
- **Security Architecture Team**: Technical security design and implementation
- **All Employees**: Responsibility to comply with security policies and report incidents

### 3.2 Information Security Committee
An Information Security Committee shall meet quarterly to:
- Review security metrics and KPIs
- Assess emerging threats and vulnerabilities
- Approve security investments and resource allocation
- Review incident reports and lessons learned
- Monitor compliance with regulatory requirements

---

## 4. ASSET MANAGEMENT

### 4.1 Information Classification
All information assets shall be classified according to HALOGATE's data classification scheme:
- **Secret**: Cryptographic keys, authentication credentials, encryption master keys
- **Confidential**: Client personal data, compliance records, audit evidence, smart contract source code
- **Internal**: Business processes, internal communications, employee records
- **Public**: Marketing materials, published documentation, public API specifications

### 4.2 Asset Inventory
A comprehensive inventory of information assets shall be maintained, including:
- Hardware and software assets
- Data repositories and databases
- Blockchain nodes and smart contracts
- Cloud infrastructure components
- Third-party integrations and APIs

---

## 5. ACCESS CONTROL

### 5.1 Access Management
- Role-based access control (RBAC) shall be implemented across all systems
- Multi-factor authentication (MFA) is mandatory for all administrative access
- Access reviews shall be conducted quarterly
- Privileged access shall require additional approval and monitoring

### 5.2 Blockchain-Specific Controls
- Private key management shall follow industry best practices (HSM/KMS)
- Multi-signature wallets shall be used for high-value transactions
- Smart contract deployment shall require multi-party approval
- Node access shall be restricted and monitored

---

## 6. CRYPTOGRAPHY AND KEY MANAGEMENT

### 6.1 Cryptographic Standards
- AES-256 for data at rest encryption
- TLS 1.3 for data in transit
- SHA-256 or stronger for hashing
- ECDSA/EdDSA for digital signatures

### 6.2 Key Management
- Hardware Security Modules (HSMs) for master key storage
- Automated key rotation schedules
- Secure key backup and recovery procedures
- Key lifecycle management from generation to destruction

---

## 7. OPERATIONS SECURITY

### 7.1 Change Management
All changes to production systems shall follow the change management process:
- Change request documentation and approval
- Impact assessment and risk analysis
- Testing in staging environments
- Rollback procedures
- Post-implementation review

### 7.2 Monitoring and Logging
- Centralized log management with minimum 12-month retention
- Real-time security event monitoring (SIEM)
- Automated alerting for anomalous activities
- Regular log review and analysis

### 7.3 Vulnerability Management
- Regular vulnerability scanning (weekly for critical systems)
- Penetration testing (annual external, semi-annual internal)
- Patch management within defined SLAs
- Smart contract security audits before deployment

---

## 8. INCIDENT MANAGEMENT

### 8.1 Incident Response
HALOGATE maintains a documented Incident Response Plan that includes:
- Incident classification and severity levels
- Escalation procedures and communication protocols
- Containment, eradication, and recovery procedures
- Post-incident review and lessons learned
- Regulatory notification requirements (72-hour GDPR breach notification)

### 8.2 Business Continuity
- Business Impact Analysis (BIA) updated annually
- Disaster Recovery Plan (DRP) with defined RTOs and RPOs
- Regular backup testing and recovery drills
- Geographic redundancy for critical systems

---

## 9. SUPPLIER AND VENDOR MANAGEMENT

### 9.1 Third-Party Risk Management
- Due diligence assessments for all vendors handling sensitive data
- Contractual security requirements and data processing agreements
- Regular vendor security assessments and audits
- Vendor incident notification requirements

### 9.2 Cloud Security
- Cloud service provider security certifications verification
- Data residency and sovereignty requirements
- Encryption of data in cloud environments
- Regular cloud security posture assessments

---

## 10. COMPLIANCE AND AUDIT

### 10.1 Compliance Monitoring
- Continuous compliance monitoring against ISO 27001:2022 and SOC 2 controls
- Regular internal audits of ISMS effectiveness
- Management reviews of security program performance
- Gap analysis and remediation tracking

### 10.2 Audit Support
- Maintenance of audit evidence and documentation
- Cooperation with external auditors
- Timely remediation of audit findings
- Statement of Applicability maintenance

---

## 11. SECURITY AWARENESS AND TRAINING

### 11.1 Training Program
- Security awareness training for all employees (annual)
- Role-specific security training for technical staff
- Phishing simulation exercises (quarterly)
- Blockchain security training for development teams
- Privacy and data protection training (GDPR, CCPA)

---

## 12. ENFORCEMENT

### 12.1 Policy Compliance
All employees and contractors are required to comply with this policy. Non-compliance may result in:
- Verbal or written warnings
- Mandatory additional training
- Suspension of system access
- Termination of employment or contract
- Legal action where appropriate

### 12.2 Exception Management
Exceptions to this policy must be:
- Documented with business justification
- Approved by the CISO and relevant stakeholders
- Time-limited with a defined remediation plan
- Reviewed quarterly for continued validity

---

## 13. POLICY REVIEW AND MAINTENANCE

This policy shall be reviewed:
- Annually at minimum
- After significant security incidents
- When material changes occur in business operations, technology, or regulatory requirements
- As part of the ISMS continual improvement process

---

## APPROVAL AND SIGNATURES

**Approved and Signed by:**

Geoffrey Madu
Founder & Chief Executive Officer
HALOGATE Technologies, Inc.
Date: February 19, 2026

**Policy Owner:** Chief Information Security Officer
**Document Classification:** Internal
**Distribution:** All HALOGATE Personnel

---

*This policy is part of the HALOGATE Information Security Management System (ISMS) and should be read in conjunction with supporting procedures, standards, and guidelines.*`;

const ISMS_SCOPE_CONTENT = `# HALOGATE ISMS Scope Document

**Document ID:** ISMS-SCOPE-001
**Version:** 1.0
**Classification:** Internal
**Effective Date:** February 19, 2026
**Framework:** ISO 27001:2022

---

## 1. SCOPE OF THE INFORMATION SECURITY MANAGEMENT SYSTEM

### 1.1 Organization Context
HALOGATE Technologies, Inc. operates a blockchain privacy compliance platform that provides:
- Privacy program management and automation
- Data Subject Access Request (DSAR) processing
- Privacy Impact Assessments (PIA/DPIA)
- Compliance monitoring and reporting
- Blockchain compliance tooling (smart contract auditing, on-chain privacy controls)
- Regulatory intelligence and mapping

### 1.2 ISMS Boundaries
The ISMS encompasses:
- **Cloud Infrastructure**: All cloud-hosted environments (production, staging, development)
- **Application Layer**: HALOGATE SaaS platform, APIs, and microservices
- **Data Processing**: All personal data and compliance data processed on behalf of clients
- **Blockchain Services**: Node operations, smart contract deployments, chain analytics
- **Corporate Systems**: Internal communication, HR, and business operations systems
- **Personnel**: All employees, contractors, and third-party service providers

### 1.3 Excluded from Scope
- Client-owned infrastructure and systems (except integration points)
- Public blockchain networks themselves (only HALOGATE interaction with them)
- Physical office security (fully remote/cloud-hosted operations)

### 1.4 Interested Parties
- Clients and their data subjects
- Regulatory authorities (GDPR supervisory authorities, state AGs)
- Employees and contractors
- Investors and board members
- Third-party auditors
- Cloud service providers

### 1.5 ISMS Objectives
1. Achieve and maintain ISO 27001:2022 certification
2. Maintain SOC 2 Type II attestation
3. Ensure zero critical security incidents per quarter
4. Maintain 99.9% platform availability
5. Achieve full regulatory compliance across all operating jurisdictions

---

## APPROVAL

Approved by: Geoffrey Madu, Founder & CEO
Date: February 19, 2026`;

async function main() {
  // Task 1: Insert CEO-signed Information Security Policy
  await db.execute(sql`
    INSERT INTO policies (id, title, type, content, version, status, published_at, category, frameworks, owner, description, org_profile_id, next_review_date, review_frequency_months)
    VALUES (
      gen_random_uuid(),
      'Information Security Policy',
      'information_security',
      ${ISP_CONTENT},
      '2.0',
      'published',
      '2026-02-19',
      'Governance',
      ARRAY['ISO 27001:2022', 'SOC 2 Type II'],
      'Geoffrey Madu, Founder & CEO',
      'Comprehensive Information Security Policy establishing the ISMS framework for HALOGATE, aligned with ISO 27001:2022 and SOC 2 Trust Services Criteria. Signed by CEO Geoffrey Madu.',
      '1',
      '2027-02-19',
      12
    )
    ON CONFLICT DO NOTHING
  `);
  console.log("Task 1: Information Security Policy inserted");

  // Task 2a: ISMS Scope Document
  await db.execute(sql`
    INSERT INTO policies (id, title, type, content, version, status, published_at, category, frameworks, owner, description, org_profile_id, next_review_date, review_frequency_months)
    VALUES (
      gen_random_uuid(),
      'ISMS Scope Document',
      'isms_scope',
      ${ISMS_SCOPE_CONTENT},
      '1.0',
      'published',
      '2026-02-19',
      'Governance',
      ARRAY['ISO 27001:2022'],
      'Geoffrey Madu, Founder & CEO',
      'Defines the scope and boundaries of the HALOGATE Information Security Management System (ISMS) per ISO 27001:2022 Clause 4.3.',
      '1',
      '2027-02-19',
      12
    )
    ON CONFLICT DO NOTHING
  `);
  console.log("Task 2a: ISMS Scope Document inserted");

  // Task 2b: Statement of Applicability
  await db.execute(sql`
    INSERT INTO statement_of_applicability (id, org_profile_id, name, version, framework, scope, status, approved_by, approved_at, effective_date, next_review_date, notes)
    VALUES (
      'soa-001',
      '1',
      'HALOGATE Statement of Applicability v1.0',
      '1.0',
      'ISO 27001:2022',
      'All information assets, systems, and processes within the HALOGATE ISMS scope including cloud infrastructure, SaaS platform, blockchain services, and corporate operations.',
      'approved',
      'Geoffrey Madu, Founder & CEO',
      '2026-02-19',
      '2026-02-19',
      '2027-02-19',
      'Statement of Applicability for ISO 27001:2022 Annex A controls. 85 controls applicable, 8 controls excluded with justification. Approved as part of ISMS implementation.'
    )
    ON CONFLICT DO NOTHING
  `);
  console.log("Task 2b: Statement of Applicability inserted");

  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
