# Appendix C: Evidence Package Requirements

**GDPR Article 40 Code of Conduct for Blockchain Industry**
**Version**: 1.0
**Date**: January 2026

---

## Purpose

This appendix provides detailed specifications for evidence documentation required to demonstrate compliance with each of the 45 mandatory requirements of the Code of Conduct. Evidence packages are used for:

1. **Initial Adherence Application**: Submitted to the Monitoring Body for Code adherence approval
2. **Annual Compliance Audits**: Reviewed during yearly verification procedures
3. **Supervisory Authority Investigations**: Provided to CNIL or other DPAs upon request
4. **Internal Compliance Reviews**: Used by DPOs and compliance teams for self-assessment

---

## General Evidence Requirements

### Document Standards

All evidence documents must meet the following standards:

**Format Requirements**:

- **File Formats**: PDF/A for long-term preservation, DOCX for working documents, MD for technical documentation
- **Language**: English or French (preferred for CNIL submission), with certified translations for other languages
- **Version Control**: All documents must include version number, date, and change history
- **Digital Signatures**: Executive-level approvals digitally signed per eIDAS Regulation
- **Metadata**: Include author, creation date, last modified date, classification level

**Retention Standards**:

- **Active Compliance Period**: Minimum 3 years from document creation
- **Post-Adherence**: 5 years after Code adherence termination
- **Incident Records**: 7 years for breach notifications and enforcement actions
- **Destruction**: Secure deletion with documented destruction certificate

**Update Frequencies**:

- **Critical Documents** (Privacy Notices, DPIAs): Quarterly review, update as needed
- **Operational Documents** (Procedures, Policies): Annual review minimum
- **Audit Evidence** (Test Results, Logs): Continuous generation, monthly review
- **Training Records**: Updated per training event, quarterly aggregate reporting

**Audit Trail Requirements**:

- All evidence documents must be tracked in Document Management System (DMS)
- Access logs maintained showing who viewed/modified documents
- Change history preserved with before/after versions
- Approval workflow documented with timestamps

---

## Section 1: Scope & Applicability Evidence (Requirements 1.1-1.7)

### 1.1 Service Documentation Evidence

**Primary Documents Required**:

1. **Service Catalog** (Update: Quarterly)
   - Complete list of blockchain services offered
   - Network identifiers (Ethereum Mainnet, Polygon, etc.)
   - Service activation/deactivation dates
   - Customer segment breakdown (retail, institutional, enterprise)

2. **Smart Contract Inventory** (Update: Real-time)
   - Contract addresses with network identifiers
   - Contract source code or verification links (Etherscan)
   - Contract purpose and functionality description
   - Deployment date and deployer wallet address
   - Upgradability status (immutable, proxy pattern, governance)
   - Personal data processed by each contract

3. **Personal Data Mapping** (Update: Quarterly)
   - Data categories per GDPR Article 4(1) definitions
   - Data sources (user input, blockchain, third-party APIs)
   - Processing purposes per Article 6 legal bases
   - Data flow diagrams showing on-chain/off-chain paths
   - Data retention periods per category

4. **Legal Basis Documentation** (Update: As needed)
   - Article 6(1)(a) Consent: Consent management records
   - Article 6(1)(b) Contract: Terms of Service, user agreements
   - Article 6(1)(c) Legal Obligation: AML/CTF compliance requirements
   - Article 6(1)(f) Legitimate Interest: LIA documentation per Article 13(1)(d)

**Supporting Documents**:

- Network architecture diagrams
- API documentation showing data collection endpoints
- Database schema documentation
- Third-party integration specifications

**Retention**: 5 years
**Format**: PDF/A + machine-readable JSON export

---

### 1.2 Controller/Processor Relationships Evidence

**Primary Documents Required**:

1. **RACI Matrix** (Update: Semi-annually)
   - Responsible, Accountable, Consulted, Informed assignments
   - Data controller identification per processing activity
   - Data processor identification with contact details
   - Joint controller arrangements per Article 26

2. **Data Processing Agreements (DPAs)** (Update: As needed)
   - Article 28 compliant DPAs with all processors
   - Processing instructions documentation
   - Sub-processor authorization records
   - Security obligations per Article 32
   - Audit rights provisions
   - Data breach notification procedures (72-hour requirement)
   - Signed and dated by both parties

3. **Joint Controller Arrangements** (Update: As needed)
   - Article 26 arrangements documented
   - Responsibility allocation matrices
   - Data subject rights handling procedures
   - Dispute resolution mechanisms
   - Public-facing summary per Article 26(2)

4. **Data Flow Maps** (Update: Quarterly)
   - Visual diagrams showing all data flows
   - On-chain vs. off-chain data segregation
   - Cross-border transfer routes
   - Data minimization checkpoints

**Supporting Documents**:

- Processor due diligence assessments
- Sub-processor approval logs
- Amendment records to DPAs
- Termination procedures documentation

**Retention**: 7 years post-contract termination
**Format**: PDF/A with digitally signed originals

---

### 1.3 MiCA Compliance Integration Evidence

**Primary Documents Required**:

1. **MiCA-GDPR Gap Analysis** (Update: Annually)
   - Mapping of MiCA Title III requirements to GDPR provisions
   - Overlapping obligations identification
   - Conflict resolution procedures
   - Compliance resource allocation

2. **Integrated Compliance Calendar** (Update: Monthly)
   - GDPR deadlines (DPIA reviews, audit schedules)
   - MiCA reporting obligations (quarterly reports to competent authority)
   - Training schedules for both frameworks
   - Regulatory update monitoring process

3. **Cross-Framework Policies** (Update: Annually)
   - Unified privacy and crypto-asset handling policy
   - Customer onboarding procedures (KYC + GDPR)
   - Complaint handling procedures meeting both frameworks
   - Incident response plans (GDPR breach + MiCA operational incidents)

**Supporting Documents**:

- MiCA authorization certificate (if applicable)
- Competent authority correspondence
- Joint audit reports addressing both frameworks

**Retention**: 5 years
**Format**: PDF/A
**N/A Condition**: If MiCA does not apply, document legal basis for non-applicability

---

### 1.4 DPO Designation Evidence

**Primary Documents Required**:

1. **DPO Appointment Letter** (Update: As needed)
   - Formal designation per Article 37
   - Reporting structure (directly to highest management level)
   - Contact details published per Article 37(7)
   - Term of appointment
   - Removal/replacement procedures

2. **DPO Qualification Records** (Update: Annually)
   - Professional qualifications (CIPP/E, CIPM, CIPT certifications)
   - Blockchain-specific training certificates
   - Legal background documentation
   - Continuing education records (minimum 20 CPE hours/year)

3. **Resource Allocation** (Update: Annually)
   - Budget allocation for DPO function
   - Staff support (FTE allocation)
   - Tool access (compliance software, legal databases)
   - Independent decision-making authority documentation

4. **DPO Activity Reports** (Update: Quarterly)
   - Data subject request metrics
   - DPIA review activities
   - Training delivered
   - Supervisory authority communications
   - Risk issues escalated to management

**Supporting Documents**:

- DPO independence assessment
- Conflict of interest declarations
- Professional liability insurance certificate

**Retention**: 7 years post-DPO tenure
**Format**: PDF/A

---

### 1.5 Records of Processing Activities Evidence

**Primary Documents Required**:

1. **Article 30 Register** (Update: Continuous)
   - Processing activity name and description
   - Controller/processor contact details
   - Processing purposes
   - Data subject categories
   - Personal data categories
   - Recipient categories (including international transfers)
   - Retention periods
   - Technical and organizational measures description

2. **Processing Activity Details** (Update: Per activity change)
   - Detailed processing descriptions
   - Data flow diagrams per activity
   - Legal basis justification
   - Data minimization assessment
   - Storage location documentation

**Supporting Documents**:

- Processing activity creation/modification logs
- Annual register review sign-off
- Supervisory authority disclosure records (if requested)

**Retention**: Duration of processing + 3 years
**Format**: Structured database with PDF export capability

---

### 1.6 Risk Assessment Documentation Evidence

**Primary Documents Required**:

1. **Enterprise Risk Register** (Update: Quarterly)
   - Risk identification and categorization
   - Inherent risk scoring (likelihood × impact)
   - Control effectiveness assessment
   - Residual risk levels
   - Risk ownership assignments
   - Mitigation action plans with deadlines

2. **Risk Assessment Methodology** (Update: Annually)
   - Risk scoring criteria definitions
   - Risk appetite thresholds
   - Escalation triggers
   - Review frequencies per risk level

3. **High-Risk Processing Identification** (Update: Quarterly)
   - DPIA trigger assessment per Article 35(3)
   - WP248 criteria application (9-point test)
   - Systematic monitoring activities
   - Large-scale processing definitions
   - Special category data processing

**Supporting Documents**:

- Board-level risk reports
- Risk committee meeting minutes
- External risk assessments (penetration tests, audits)

**Retention**: 5 years
**Format**: PDF/A + risk management system exports

---

### 1.7 Privacy Policy Publication Evidence

**Primary Documents Required**:

1. **Published Privacy Notice** (Update: Quarterly review)
   - Article 13/14 compliant privacy notice
   - Blockchain-specific disclosures (immutability, crypto-shredding)
   - Plain language explanations
   - Multi-language versions (if serving EU customers)
   - Accessibility compliance (WCAG 2.1 Level AA)

2. **Publication Evidence** (Update: Continuous)
   - Website screenshots with timestamp
   - URL and last-modified metadata
   - Version history with change logs
   - User notification records for material changes
   - Archive.org or similar third-party archival proof

3. **User Communication Records** (Update: Per change)
   - Email notifications to users (for material changes)
   - In-app notification delivery logs
   - Read receipt/acknowledgment records
   - User consent refresh records (if applicable)

**Supporting Documents**:

- Legal review approval of privacy notice
- Plain language assessment results
- Accessibility audit reports

**Retention**: 7 years per version
**Format**: PDF/A with web archive links

---

## Section 2: Lawfulness of Processing Evidence (Requirements 2.1-2.6)

### 2.1 Legal Basis Identification Evidence

**Primary Documents Required**:

1. **Legal Basis Matrix** (Update: Quarterly)
   - Processing activity mapped to Article 6(1) legal basis
   - Justification for each legal basis selection
   - Fallback legal basis (if applicable)
   - Documented legal review approval

2. **Consent Management Records** (Article 6(1)(a))
   - Consent request text and context
   - Timestamp of consent collection
   - User identifier (pseudonymized if necessary)
   - Consent scope and granularity
   - Withdrawal mechanism availability
   - Consent proof (cryptographic signature, audit log)

3. **Contractual Necessity Documentation** (Article 6(1)(b))
   - Terms of Service/User Agreement
   - Necessity assessment per EDPB Guidelines
   - Alternative processing method analysis
   - User expectation alignment evidence

4. **Legitimate Interest Assessments** (Article 6(1)(f))
   - Three-part LIA test documentation:
     - Purpose test (legitimate interest identification)
     - Necessity test (less intrusive alternatives considered)
     - Balancing test (data subject interests vs. controller interests)
   - Balancing test scoring matrix
   - Legal review approval
   - Periodic reassessment records (annually minimum)

**Supporting Documents**:

- EDPB guidelines interpretation memos
- Legal counsel opinions
- Data subject expectation surveys

**Retention**: Duration of processing + 5 years
**Format**: PDF/A

---

### 2.2 Consent Management Evidence

**Primary Documents Required**:

1. **Consent Mechanism Documentation** (Update: As needed)
   - User interface screenshots showing consent requests
   - Consent text with timestamp
   - Granular consent options (separate checkboxes per purpose)
   - Pre-ticked box prohibition compliance
   - Clear affirmative action requirement (button clicks, signatures)

2. **Consent Logs Database** (Update: Real-time)
   - User ID + timestamp + consent scope
   - IP address and device fingerprint
   - Consent version number
   - Consent method (web form, API call, signed message)
   - Cryptographic proof (signed hash of consent event)

3. **Withdrawal Mechanism** (Update: As needed)
   - User interface for consent withdrawal
   - Processing time documentation (immediate effect)
   - User notification upon withdrawal
   - Downstream processor notification procedures

4. **Consent Refresh Process** (Update: Annually)
   - Consent expiry policy (maximum 24 months)
   - Automated refresh request system
   - Expired consent handling procedures
   - Re-consent campaigns documentation

**Supporting Documents**:

- A/B testing results for consent request clarity
- User feedback on consent mechanisms
- Legal review of consent language

**Retention**: Duration of processing + 7 years (proof of lawful processing)
**Format**: Database with audit trail + PDF reports

---

### 2.3 Special Category Data Prohibition Evidence

**Primary Documents Required**:

1. **Data Classification Policy** (Update: Annually)
   - Article 9 special category definitions
   - Article 10 criminal conviction data definitions
   - Prohibition enforcement procedures
   - Exception handling process (if Article 9(2) conditions met)

2. **Technical Controls** (Update: Continuous monitoring)
   - Input validation rules blocking special category data
   - Pattern detection algorithms (e.g., health keywords)
   - Automated flagging and quarantine procedures
   - Manual review process for flagged data

3. **Training Records** (Update: Annually)
   - Staff training on special category identification
   - Training completion certificates
   - Quiz results testing comprehension
   - Refresher training schedules

4. **Incident Logs** (Update: Continuous)
   - Accidental special category data collection incidents
   - Incident response actions taken
   - Data deletion verification
   - User notification (if breach threshold met)

**Supporting Documents**:

- Technical specification for data validation rules
- Test results demonstrating blocking effectiveness
- Penetration testing reports

**Retention**: 7 years
**Format**: PDF/A + technical logs

---

### 2.4 Data Minimization Evidence

**Primary Documents Required**:

1. **Data Minimization Assessments** (Update: Quarterly per processing activity)
   - Necessity justification for each data field
   - Alternative processing method analysis
   - Optional vs. mandatory field designation
   - Progressive disclosure implementation (collect data only when needed)

2. **Form Field Audits** (Update: Quarterly)
   - Screenshots of all data collection forms
   - Field-by-field necessity justification
   - Removal of unnecessary fields documentation
   - User testing results on simplified forms

3. **Privacy by Design Documentation** (Update: Per system change)
   - System design documents showing minimization principles
   - Architecture decision records (ADRs) for privacy choices
   - Code review evidence for data collection endpoints
   - Default privacy settings documentation

**Supporting Documents**:

- User complaints about excessive data collection
- Comparative analysis with industry standards
- EDPB Guidelines 04/2019 application evidence

**Retention**: 5 years
**Format**: PDF/A + code repository links

---

### 2.5 Purpose Limitation Evidence

**Primary Documents Required**:

1. **Purpose Documentation** (Update: Per processing activity)
   - Original purpose statement (clear, specific, explicit)
   - Purpose change documentation (if applicable)
   - Compatibility assessment per Article 6(4) criteria
   - User notification for purpose changes

2. **Secondary Use Controls** (Update: Continuous)
   - Access control policies limiting use to stated purposes
   - Automated enforcement mechanisms
   - Purpose-specific data segregation
   - Exception handling process (with DPO approval)

3. **Further Processing Assessments** (Update: As needed)
   - Article 6(4) compatibility test documentation
   - Link between original and new purposes
   - Nature of data and processing context
   - Safeguards for new processing
   - Data subject expectations analysis

**Supporting Documents**:

- Privacy notice purpose statements
- User consent records for purpose expansion
- Legal counsel opinions on compatibility

**Retention**: Duration of processing + 5 years
**Format**: PDF/A

---

### 2.6 Transparent Communication Evidence

**Primary Documents Required**:

1. **Transparency Assessment** (Update: Annually)
   - Plain language evaluation (Flesch Reading Ease score ≥60)
   - Multi-language availability
   - Accessibility compliance (WCAG 2.1 Level AA)
   - User comprehension testing results

2. **Communication Records** (Update: Continuous)
   - Privacy notice delivery confirmation
   - Material change notifications to users
   - Data subject rights information provision
   - Response to user questions log

3. **Article 13/14 Compliance Checklist** (Update: Quarterly)
   - Identity and contact details of controller ✓
   - Contact details of DPO ✓
   - Purposes and legal basis ✓
   - Legitimate interests (if applicable) ✓
   - Recipients or categories ✓
   - International transfers and safeguards ✓
   - Retention periods ✓
   - Data subject rights information ✓
   - Right to withdraw consent (if applicable) ✓
   - Right to lodge complaint ✓
   - Source of data (if not from data subject) ✓
   - Automated decision-making information ✓

**Supporting Documents**:

- User surveys on privacy notice comprehension
- Accessibility audit reports
- Translations certification

**Retention**: 7 years per version
**Format**: PDF/A

---

## Section 3: Data Subject Rights Evidence (Requirements 3.1-3.7)

### 3.1 Rights Facilitation Mechanisms Evidence

**Primary Documents Required**:

1. **Rights Request Portal Documentation** (Update: As needed)
   - User interface screenshots
   - Multi-channel access (web, email, postal, in-person)
   - Authentication mechanisms
   - Request submission confirmation
   - Accessibility compliance

2. **Request Processing Procedures** (Update: Annually)
   - Standard operating procedures (SOPs) for each right
   - Response templates
   - Escalation procedures for complex requests
   - Identity verification protocols
   - Response timeline tracking system

3. **Request Metrics** (Update: Monthly)
   - Request volume by type (access, erasure, rectification, etc.)
   - Response time metrics (median, 95th percentile)
   - Request approval/rejection rates
   - User satisfaction scores
   - Backlog aging reports

**Supporting Documents**:

- Staff training on rights handling
- Audit trails for request processing
- User communications (anonymized samples)

**Retention**: 7 years
**Format**: Database with monthly PDF reports

---

### 3.2 Right of Access Evidence

**Primary Documents Required**:

1. **Article 15 Access Request Procedures** (Update: Annually)
   - Identity verification steps (2-factor authentication, ID document check)
   - Data compilation process (automated + manual review)
   - Response format (structured PDF, JSON export)
   - Delivery method (encrypted email, secure portal)
   - First copy free, subsequent requests reasonable fee policy

2. **Access Request Logs** (Update: Real-time)
   - Request ID + timestamp + user ID
   - Verification method used
   - Data categories provided
   - Response delivery confirmation
   - Processing time (target: <30 days, complex: <90 days)

3. **Sample Access Responses** (Update: Quarterly)
   - Anonymized examples of access responses
   - Demonstrates completeness per Article 15(1) requirements:
     - Purposes of processing ✓
     - Categories of personal data ✓
     - Recipients ✓
     - Retention periods ✓
     - Rights information ✓
     - Source of data (if not from data subject) ✓
     - Automated decision-making ✓

**Supporting Documents**:

- User feedback on access response quality
- Legal review of response templates
- Technical specifications for data export

**Retention**: 7 years
**Format**: Database + PDF samples

---

### 3.3 Right to Rectification Evidence

**Primary Documents Required**:

1. **Rectification Request Procedures** (Update: Annually)
   - Request authentication process
   - Data accuracy verification steps
   - On-chain vs. off-chain data handling (on-chain: append corrective record)
   - Recipient notification procedures (Article 19)
   - Completion confirmation to data subject

2. **Rectification Logs** (Update: Real-time)
   - Request ID + timestamp + data field modified
   - Original value + corrected value
   - Verification evidence (supporting documentation from user)
   - Recipients notified
   - Processing time

3. **On-Chain Correction Mechanisms** (Update: As needed)
   - Smart contract rectification functions
   - Corrective transaction procedures
   - Data provenance tracking
   - User notification of on-chain append

**Supporting Documents**:

- Technical specifications for rectification workflows
- Test results for correction mechanisms
- Recipient notification templates

**Retention**: 7 years
**Format**: Database + audit trail

---

### 3.4 Right to Erasure Implementation Evidence

**Primary Documents Required**:

1. **Erasure Request Procedures** (Update: Annually)
   - Article 17 grounds assessment (consent withdrawal, no longer necessary, etc.)
   - Exception evaluation (legal obligation, legal claims, public interest)
   - Off-chain deletion process (secure wipe per NIST SP 800-88)
   - On-chain crypto-shredding process (see Appendix F)
   - Recipient notification procedures (Article 19)

2. **Crypto-Shredding Implementation** (Update: Continuous monitoring)
   - Encryption key destruction logs
   - HSM destruction certificates
   - Backup system key wipe verification
   - Third-party audit reports on crypto-shredding effectiveness

3. **Erasure Request Logs** (Update: Real-time)
   - Request ID + timestamp + erasure grounds
   - Exception assessment outcome
   - Erasure method (deletion vs. crypto-shredding)
   - Verification evidence (data no longer accessible)
   - Recipients notified
   - Processing time

4. **Rejection Documentation** (Update: Per rejection)
   - Legal grounds for rejection (Article 17(3) exceptions)
   - User notification with explanation
   - Complaint procedures information
   - DPO review of rejections

**Supporting Documents**:

- Legal counsel opinions on erasure obligations
- Technical specifications for crypto-shredding
- NIST 800-88 compliance evidence

**Retention**: 7 years (even after data erasure—retain metadata and audit trail)
**Format**: Database + HSM certificates (PDF)

---

### 3.5 Right to Restriction Evidence

**Primary Documents Required**:

1. **Restriction Request Procedures** (Update: Annually)
   - Article 18 grounds assessment (accuracy contested, unlawful processing, etc.)
   - Technical implementation (data flagging, access restriction)
   - Lifting restriction procedures
   - User notification process

2. **Restricted Data Management** (Update: Real-time)
   - Database flagging system
   - Access control enforcement (storage only, no processing)
   - Exception handling (user consent or legal claims)
   - Audit trails for restricted data access attempts

3. **Restriction Request Logs** (Update: Real-time)
   - Request ID + timestamp + restriction grounds
   - Data categories restricted
   - Restriction implementation verification
   - Lifting date (if applicable)
   - User notification confirmations

**Supporting Documents**:

- Technical specifications for restriction mechanisms
- Test results demonstrating access prevention
- Legal review of restriction grounds assessment

**Retention**: 7 years
**Format**: Database + technical logs

---

### 3.6 Right to Data Portability Evidence

**Primary Documents Required**:

1. **Portability Request Procedures** (Update: Annually)
   - Article 20 applicability assessment (consent or contract basis only)
   - Data format specifications (JSON, CSV, XML)
   - Technical feasibility evaluation
   - Direct transmission to another controller (if requested and feasible)

2. **Data Export Specifications** (Update: As needed)
   - Structured, commonly used, machine-readable formats
   - Schema documentation
   - On-chain data export (transaction history, wallet balances)
   - Off-chain data export (account info, preferences)
   - Metadata inclusion (timestamps, data categories)

3. **Portability Request Logs** (Update: Real-time)
   - Request ID + timestamp + data scope
   - Export format provided
   - Direct transmission executed (if applicable)
   - Delivery confirmation
   - Processing time

4. **Interoperability Testing** (Update: Annually)
   - Test results for data import by third parties
   - Format compatibility verification
   - User feedback on export usability

**Supporting Documents**:

- Technical documentation on export formats
- Sample exported data packages (anonymized)
- Legal analysis of portability scope

**Retention**: 7 years
**Format**: Database + technical specifications (PDF)

---

### 3.7 Right to Object Evidence

**Primary Documents Required**:

1. **Objection Request Procedures** (Update: Annually)
   - Article 21(1) objection to legitimate interest processing
   - Article 21(2) objection to direct marketing (absolute right)
   - Compelling legitimate grounds assessment
   - Processing cessation procedures

2. **Direct Marketing Opt-Out** (Update: Real-time)
   - Opt-out mechanism availability (every marketing communication)
   - Automated opt-out processing (immediate effect)
   - Suppression list management
   - Cross-channel opt-out (email, SMS, push notifications)

3. **Objection Request Logs** (Update: Real-time)
   - Request ID + timestamp + objection grounds
   - Compelling legitimate grounds assessment (if applicable)
   - Processing cessation verification
   - User notification of outcome
   - Processing time

**Supporting Documents**:

- Legal analysis of compelling legitimate grounds
- Technical specifications for processing cessation
- Marketing suppression list audit

**Retention**: 7 years
**Format**: Database + legal memos (PDF)

---

## Section 4: Security & Technical Measures Evidence (Requirements 4.1-4.7)

### 4.1 Article 32 Security Measures Evidence

**Primary Documents Required**:

1. **Security Policy Documentation** (Update: Annually)
   - Information security management system (ISMS) per ISO 27001
   - Security control catalog mapped to Article 32 requirements:
     - Pseudonymization and encryption ✓
     - Confidentiality, integrity, availability ✓
     - Resilience of processing systems ✓
     - Ability to restore availability ✓
     - Regular testing and evaluation ✓

2. **Technical Security Controls** (Update: Continuous monitoring)
   - Encryption standards (AES-256, TLS 1.3)
   - Access control mechanisms (RBAC, MFA)
   - Network segmentation
   - Intrusion detection/prevention systems
   - Security information and event management (SIEM)
   - Vulnerability management program

3. **Security Testing Results** (Update: Annually minimum)
   - Penetration testing reports (external and internal)
   - Vulnerability scan results
   - Security code reviews
   - Social engineering tests
   - Disaster recovery drills
   - Incident response tabletop exercises

4. **Security Certifications** (Update: Per certification cycle)
   - ISO 27001 certificate
   - SOC 2 Type II report
   - PCI-DSS compliance (if processing payment card data)
   - Blockchain-specific security audits (smart contract audits)

**Supporting Documents**:

- Security budget allocation
- Security awareness training records
- Vendor security assessments
- Patch management logs

**Retention**: 7 years
**Format**: PDF/A (reports), database (logs)

---

### 4.2 Encryption Requirements Evidence

**Primary Documents Required**:

1. **Encryption Standards Documentation** (Update: Annually)
   - Encryption algorithms approved (AES-256-GCM, ChaCha20-Poly1305)
   - Key management procedures (generation, storage, rotation, destruction)
   - Data-at-rest encryption (database, file storage, backups)
   - Data-in-transit encryption (TLS 1.3, Perfect Forward Secrecy)
   - End-to-end encryption for sensitive communications

2. **Key Management System** (Update: Continuous monitoring)
   - Hardware Security Module (HSM) specifications (FIPS 140-2 Level 2+)
   - Key hierarchy documentation (Master Key → KEK → DEK)
   - Key rotation schedules (annually minimum)
   - Key backup and recovery procedures
   - Key destruction logs (with HSM certificates)

3. **Encryption Implementation Evidence** (Update: Quarterly)
   - Code review evidence for encryption usage
   - Configuration audits (cipher suites, key lengths)
   - Compliance scans (weak encryption detection)
   - Third-party security audits

4. **Crypto-Shredding Capability** (Update: As needed)
   - Technical specifications per Appendix F
   - Test results demonstrating data unrecoverability post-key-destruction
   - Key destruction procedure documentation
   - Annual third-party audit of crypto-shredding effectiveness

**Supporting Documents**:

- Cryptographic algorithm change management
- HSM vendor certifications
- NIST compliance documentation

**Retention**: 7 years
**Format**: PDF/A + technical logs

---

### 4.3 Access Control & Authentication Evidence

**Primary Documents Required**:

1. **Access Control Policy** (Update: Annually)
   - Role-Based Access Control (RBAC) model
   - Principle of least privilege implementation
   - Segregation of duties matrix
   - Access request/approval workflows
   - Access review procedures (quarterly minimum)

2. **Authentication Standards** (Update: Annually)
   - Multi-Factor Authentication (MFA) mandatory for privileged access
   - Password policy (complexity, expiration, history)
   - Biometric authentication (if applicable)
   - Single Sign-On (SSO) integration
   - Session management (timeouts, concurrent session limits)

3. **Access Logs** (Update: Real-time)
   - User authentication events (success/failure)
   - Authorization decisions (access granted/denied)
   - Privileged access usage (admin actions)
   - Log retention (minimum 12 months)
   - Log integrity protection (WORM storage)

4. **Access Review Records** (Update: Quarterly)
   - User access recertification reports
   - Orphaned account identification and removal
   - Excessive privilege identification and remediation
   - Separation of duties violation detection

**Supporting Documents**:

- Identity and Access Management (IAM) system documentation
- User provisioning/deprovisioning procedures
- Privileged access management (PAM) solution configuration

**Retention**: 7 years (policy), 3 years (logs)
**Format**: PDF/A (policies), database (logs)

---

### 4.4 Pseudonymization Implementation Evidence

**Primary Documents Required**:

1. **Pseudonymization Strategy** (Update: Annually)
   - Pseudonymization techniques employed (hashing, tokenization, encryption)
   - Use cases for pseudonymization (analytics, testing, blockchain recording)
   - Re-identification risk assessment
   - Key/mapping table separation and protection

2. **Technical Implementation** (Update: As needed)
   - Wallet address generation procedures (HD wallets, key derivation)
   - Hash function specifications (SHA-256, BLAKE2b)
   - Salt/pepper usage for hash uniqueness
   - Tokenization vault architecture (if applicable)
   - Pseudonym-to-identity mapping protection (access controls, encryption)

3. **Re-identification Risk Assessment** (Update: Annually)
   - K-anonymity analysis
   - Data linkage risk evaluation
   - Auxiliary information availability assessment
   - Singling out, linkability, inference tests per EDPB Opinion 05/2014

4. **Testing Evidence** (Update: Annually)
   - Re-identification attack simulations
   - Data scientist testing of analytics on pseudonymized data
   - Mapping table access attempt logs (should show restricted access)

**Supporting Documents**:

- EDPB Opinion 05/2014 on Anonymisation Techniques application
- Data scientist reports on pseudonymized data utility
- Legal opinions on pseudonymization sufficiency

**Retention**: 5 years
**Format**: PDF/A + technical specifications

---

### 4.5 Data Breach Response Plan Evidence

**Primary Documents Required**:

1. **Incident Response Plan** (Update: Annually)
   - Incident classification matrix (severity levels)
   - Response team roles and responsibilities
   - Escalation procedures
   - Communication protocols (internal and external)
   - Post-incident review process

2. **72-Hour Breach Notification Procedures** (Update: Annually)
   - Breach detection mechanisms
   - Breach assessment criteria (Article 33 notification threshold)
   - DPA notification templates (CNIL online form)
   - Data subject notification procedures (Article 34)
   - Notification timeline tracking system

3. **Breach Log Register** (Update: Real-time)
   - Incident ID + timestamp + description
   - Personal data categories affected
   - Data subject count (estimated)
   - Breach cause and remediation actions
   - DPA notification status
   - Data subject notification status
   - Post-incident review findings

4. **Testing and Drills** (Update: Annually minimum)
   - Tabletop exercise documentation
   - Simulated breach response times
   - Lessons learned reports
   - Plan update actions

**Supporting Documents**:

- DPA notification confirmations
- Data subject notification samples
- External legal counsel engagement records
- Forensics reports (if applicable)

**Retention**: 7 years per incident
**Format**: Database + incident reports (PDF)

---

### 4.6 Audit & Monitoring Evidence

**Primary Documents Required**:

1. **Audit Program** (Update: Annually)
   - Annual audit schedule
   - Audit scope per processing activity
   - Internal vs. external audit allocation
   - Audit criteria and standards (ISO 27001, SOC 2)

2. **Audit Reports** (Update: Per audit)
   - Executive summary with findings
   - Detailed findings with evidence
   - Risk ratings per finding
   - Management responses and action plans
   - Remediation deadline tracking

3. **Monitoring Systems** (Update: Continuous)
   - Security Information and Event Management (SIEM) implementation
   - Key performance indicators (KPIs) for privacy and security
   - Dashboard screenshots with real-time metrics
   - Alert configuration and response procedures
   - Log aggregation and analysis

4. **Remediation Tracking** (Update: Monthly)
   - Open findings register
   - Remediation status tracking
   - Aging reports for overdue actions
   - Executive escalation for critical delays

**Supporting Documents**:

- Internal audit charter
  - External auditor independence documentation
- Audit committee meeting minutes

**Retention**: 7 years per audit
**Format**: PDF/A

---

### 4.7 Backup & Recovery Evidence

**Primary Documents Required**:

1. **Backup and Recovery Policy** (Update: Annually)
   - Backup frequency (daily incremental, weekly full)
   - Backup retention periods
   - Off-site backup locations (geographic diversity)
   - Encryption of backups (AES-256)
   - Backup integrity verification procedures

2. **Recovery Time Objective (RTO) / Recovery Point Objective (RPO)** (Update: Annually)
   - RTO/RPO definitions per system criticality
   - Service tier classifications (Tier 1: <4 hours, Tier 2: <24 hours)
   - Recovery procedure documentation
   - Failover mechanisms (hot standby, warm standby, cold standby)

3. **Disaster Recovery Testing** (Update: Semi-annually)
   - Test plan and scenarios
   - Test execution results
   - Recovery time actual vs. RTO comparison
   - Data loss actual vs. RPO comparison
   - Lessons learned and plan updates

4. **Backup Logs** (Update: Continuous)
   - Backup job completion status
   - Backup size and duration metrics
   - Failure alerts and remediation
   - Restoration request logs (with reason and approver)

**Supporting Documents**:

- Business continuity plan
- Disaster declaration procedures
- Vendor SLAs for backup services

**Retention**: 7 years (policy), 3 years (logs)
**Format**: PDF/A + database

---

## Section 5: International Transfers Evidence (Requirements 5.1-5.5)

### 5.1 Transfer Mechanism Identification Evidence

**Primary Documents Required**:

1. **Data Transfer Inventory** (Update: Quarterly)
   - Complete list of international transfers
   - Origin country and destination country
   - Data categories transferred
   - Transfer mechanism per Chapter V GDPR:
     - Article 45 Adequacy Decision
     - Article 46 Appropriate Safeguards (SCCs, BCRs, etc.)
     - Article 49 Derogations (if exceptional)
   - Transfer frequency and volume

2. **Transfer Mechanism Documentation** (Update: As needed)
   - Standard Contractual Clauses (SCCs) - 2021 version
   - Binding Corporate Rules (BCRs) approval
   - Adequacy decision references (UK, Japan, etc.)
   - Derogation justifications (if applicable)

3. **Data Importer Assessments** (Update: Annually)
   - Data importer security and privacy practices evaluation
   - Local law assessment per Schrems II requirements
   - Supplementary measures identification
   - Data importer audit rights exercised

**Supporting Documents**:

- Legal counsel opinions on transfer legality
- Data importer questionnaires
- Contractual documentation with data importers

**Retention**: Duration of transfer relationship + 7 years
**Format**: PDF/A

---

### 5.2 Standard Contractual Clauses Evidence

**Primary Documents Required**:

1. **SCC Agreements** (Update: Per agreement)
   - 2021 EU Commission SCC templates used
   - Module selection (Controller-to-Controller, Controller-to-Processor, etc.)
   - Annex completion (data description, technical measures, sub-processors)
   - Signatures from both parties with dates

2. **SCC Implementation Evidence** (Update: Annually)
   - Compliance audits of data importer's obligations
   - Security measures verification per Annex II
   - Data subject rights facilitation procedures
   - Sub-processor notifications and approvals

3. **SCC Register** (Update: Continuous)
   - List of all active SCC agreements
   - Parties, effective dates, termination dates
   - Module used and data transfer description
   - Review status and next review date

**Supporting Documents**:

- Legal review of SCC annexes
- Data importer audit reports
- Sub-processor due diligence

**Retention**: Duration of agreement + 7 years
**Format**: PDF/A with digital signatures

---

### 5.3 Transfer Impact Assessment Evidence

**Primary Documents Required**:

1. **TIA Methodology** (Update: Annually)
   - Step-by-step TIA procedure per Appendix G
   - Destination country law assessment criteria
   - Supplementary measures catalog
   - Risk scoring matrix
   - Approval workflow (DPO + legal counsel)

2. **Individual TIAs** (Update: Annually per transfer)
   - Destination country legal framework analysis
   - Government access to data risk assessment
   - Surveillance law evaluation
   - Remedies and redress availability
   - Supplementary measures identification and implementation
   - Residual risk evaluation
   - DPO sign-off

3. **TIA Register** (Update: Continuous)
   - List of all completed TIAs
   - Transfer description and destination
   - Risk rating (High, Medium, Low)
   - Supplementary measures implemented
   - Next review date

4. **Supplementary Measures Implementation** (Update: Per TIA)
   - Technical measures (e.g., encryption, anonymization)
   - Contractual measures (e.g., data minimization clauses)
   - Organizational measures (e.g., data access restrictions)
   - Implementation verification evidence

**Supporting Documents**:

- EDPB Recommendations 01/2020 and 02/2020 application
- Legal opinions on destination country laws
- Supplementary measures technical specifications

**Retention**: Duration of transfer + 7 years
**Format**: PDF/A

---

### 5.4 On-Chain International Transfer Handling Evidence

**Primary Documents Required**:

1. **Blockchain Network Analysis** (Update: Annually per network)
   - Node geographic distribution mapping
   - Consensus mechanism and node operator identification
   - Data replication characteristics
   - Jurisdictional footprint assessment

2. **On-Chain Transfer Mitigation** (Update: As needed)
   - Crypto-shredding implementation (Appendix F)
   - Data minimization on-chain (wallet addresses only, no PII)
   - Off-chain storage for sensitive data
   - Privacy-preserving techniques (zero-knowledge proofs, if applicable)

3. **Legal Analysis** (Update: Annually)
   - Article 49(1) derogation applicability (if no other mechanism available)
   - Data subject information per Article 49(1) second subparagraph
   - Necessity and occasional nature documentation
   - EDPB Guidelines 2/2018 compliance

**Supporting Documents**:

- Blockchain network technical documentation
- Legal counsel opinions on blockchain transfers
- User notifications of on-chain transfer implications

**Retention**: 7 years
**Format**: PDF/A

---

### 5.5 Third Country Monitoring Evidence

**Primary Documents Required**:

1. **Legal Monitoring Process** (Update: Continuous)
   - Regulatory update tracking system
   - EDPB guidance monitoring
   - CJEU case law tracking (Schrems decisions)
   - Destination country law change monitoring
   - Alert triggers for transfer suspension

2. **Transfer Suspension Procedures** (Update: Annually)
   - Trigger criteria for transfer suspension
   - Data subject notification procedures
   - Service continuity planning (alternative transfer routes)
   - Supervisory authority communication protocols

3. **Monitoring Log** (Update: Monthly)
   - Regulatory developments logged
   - Impact assessments on existing transfers
   - Transfer mechanism updates required
   - Stakeholder notifications sent

**Supporting Documents**:

- Subscription to legal update services
- EDPB guidance download confirmations
- Internal legal memos on transfer developments

**Retention**: 7 years
**Format**: Database + monthly reports (PDF)

---

## Section 6: Smart Contract Privacy Evidence (Requirements 6.1-6.4)

### 6.1 Pre-Deployment DPIA Evidence

**Primary Documents Required**:

1. **Smart Contract DPIA** (Update: Per contract deployment)
   - DPIA template per Appendix E
   - Contract description (purpose, functionality, personal data)
   - Necessity and proportionality assessment
   - Risk assessment (privacy risks with likelihood/impact scoring)
   - Mitigation measures (technical and organizational)
   - Residual risk evaluation
   - DPO sign-off and date

2. **DPIA Supporting Analysis** (Update: Per DPIA)
   - Data flow diagrams
   - Smart contract source code review
   - Security audit reports
   - Privacy by design documentation
   - Data minimization assessment

3. **DPIA Register** (Update: Continuous)
   - List of all completed DPIAs
   - Smart contract address and network
   - Risk rating (High, Medium, Low)
   - Review status and next review date
   - Post-deployment monitoring plan

**Supporting Documents**:

- WP248 DPIA criteria application
- Smart contract security audit reports
- DPO risk opinions

**Retention**: Lifecycle of smart contract + 7 years
**Format**: PDF/A per Appendix E template

---

### 6.2 Privacy by Design Evidence

**Primary Documents Required**:

1. **Privacy by Design Documentation** (Update: Per project)
   - Privacy by Design and Default principles application
   - Architecture Decision Records (ADRs) documenting privacy choices
   - Data minimization on-chain (only wallet addresses, no PII)
   - Off-chain storage for sensitive data
   - Privacy-preserving techniques (zero-knowledge proofs, homomorphic encryption)

2. **Smart Contract Privacy Patterns** (Update: Annually)
   - Catalog of approved privacy patterns
   - Access control implementations (onlyOwner, role-based)
   - Data segregation techniques
   - Upgradeability mechanisms (proxy patterns) for privacy improvements
   - Emergency pause functions

3. **Code Review Evidence** (Update: Per deployment)
   - Privacy-focused code review checklist
   - Review by DPO or privacy engineer
   - Issue remediation documentation
   - Final approval sign-off

**Supporting Documents**:

- Privacy engineering training records
- Smart contract development standards
- Open-source library privacy assessments

**Retention**: Lifecycle of smart contract + 5 years
**Format**: PDF/A + code repository links

---

### 6.3 Smart Contract Audit Evidence

**Primary Documents Required**:

1. **Security Audit Reports** (Update: Per contract or major upgrade)
   - Independent third-party audit report
   - Audit scope and methodology
   - Findings (critical, high, medium, low severity)
   - Privacy-specific findings (data exposure, access control)
   - Remediation verification
   - Final sign-off from auditor

2. **Auditor Qualifications** (Update: Per audit)
   - Auditor firm credentials
   - Smart contract security expertise evidence
   - Privacy and GDPR knowledge verification
   - Independence documentation

3. **Audit Remediation Tracking** (Update: Continuous)
   - Open findings register
   - Remediation status and evidence
   - Re-audit for critical findings
   - Executive review for unresolved issues

**Supporting Documents**:

- Auditor engagement letters
- Audit methodology documentation
- Remediation code diffs

**Retention**: Lifecycle of smart contract + 7 years
**Format**: PDF/A

---

### 6.4 Immutability Disclosure Evidence

**Primary Documents Required**:

1. **User Disclosure Documentation** (Update: Quarterly review)
   - Privacy notice language on data immutability
   - Warning messages before on-chain transactions
   - User acknowledgment mechanisms (checkboxes, signed messages)
   - Plain language explanations of blockchain permanence

2. **Disclosure Delivery Evidence** (Update: Continuous)
   - Screenshots of disclosure interfaces
   - User acknowledgment logs (timestamp + user ID)
   - Cryptographic proof of acknowledgment (signed message)
   - Multi-language disclosure versions

3. **User Comprehension Testing** (Update: Annually)
   - User surveys on understanding of immutability
   - A/B testing of disclosure language
   - User complaints analysis (confusion indicators)
   - Disclosure improvement actions

**Supporting Documents**:

- Legal review of disclosure adequacy
- Plain language assessment results
- User feedback on disclosures

**Retention**: 7 years
**Format**: PDF/A + user acknowledgment database

---

## Section 7: Vendor & Processor Management Evidence (Requirements 7.1-7.4)

### 7.1 Processor Due Diligence Evidence

**Primary Documents Required**:

1. **Vendor Risk Assessment** (Update: Annually per vendor)
   - Due diligence questionnaire completion
   - Security and privacy practices evaluation
   - Certification review (ISO 27001, SOC 2)
   - Financial stability assessment
   - Reputation and reference checks
   - Risk scoring (High, Medium, Low)

2. **Due Diligence Checklist** (Update: Per vendor)
   - GDPR compliance verification ✓
   - Data processing security measures ✓
   - Sub-processor management ✓
   - Data breach notification procedures ✓
   - Data subject rights facilitation ✓
   - International transfer compliance ✓
   - Audit rights and cooperation ✓
   - Data return/deletion procedures ✓

3. **Vendor Register** (Update: Continuous)
   - Complete list of data processors
   - Vendor contact information
   - Data categories processed
   - Services provided
   - Risk rating
   - DPA status and dates
   - Last audit date and next audit date

**Supporting Documents**:

- Vendor security questionnaires
- Vendor certifications (ISO 27001, SOC 2)
- Vendor audit reports

**Retention**: Duration of relationship + 7 years
**Format**: Database + PDF assessments

---

### 7.2 Data Processing Agreements Evidence

**Primary Documents Required**:

1. **Article 28 DPAs** (Update: Per processor)
   - Complete Article 28 compliant DPAs
   - Mandatory clauses per Article 28(3):
     - Processing instructions ✓
     - Confidentiality obligations ✓
     - Security measures per Article 32 ✓
     - Sub-processor provisions ✓
     - Data subject rights assistance ✓
     - Deletion/return of data ✓
     - Audit rights ✓
     - Information obligations ✓
   - Signatures from both parties with dates

2. **DPA Register** (Update: Continuous)
   - List of all signed DPAs
   - Parties, effective dates, renewal dates
   - Scope of processing
   - Review status and next review date

3. **DPA Compliance Monitoring** (Update: Quarterly)
   - Processor compliance audits
   - Security measure verification
   - Sub-processor notifications received
   - Breach notification timeliness
   - Data subject rights assistance responsiveness

**Supporting Documents**:

- Legal review of DPA adequacy
- Processor audit reports
- Breach notification logs

**Retention**: Duration of agreement + 7 years
**Format**: PDF/A with digital signatures

---

### 7.3 Sub-Processor Management Evidence

**Primary Documents Required**:

1. **Sub-Processor Authorization Process** (Update: Annually)
   - General vs. specific authorization policy
   - Sub-processor approval criteria
   - Notification procedures (10+ days advance notice)
   - Objection handling process

2. **Sub-Processor Register** (Update: Continuous)
   - Complete list of authorized sub-processors
   - Sub-processor name and contact
   - Services provided
   - Data categories accessed
   - Authorization date
   - DPA flow-down status

3. **Sub-Processor Notifications** (Update: Per sub-processor change)
   - Customer notification templates
   - Notification delivery logs
   - Objection period tracking
   - Objection resolution documentation

4. **Sub-Processor Audits** (Update: Per risk-based schedule)
   - Sub-processor audit reports
   - Compliance verification
   - Remediation tracking
   - Escalation to primary processor

**Supporting Documents**:

- Sub-processor due diligence assessments
- Flow-down DPAs with sub-processors
- Customer communications on sub-processors

**Retention**: Duration of sub-processor relationship + 7 years
**Format**: Database + PDF notifications

---

### 7.4 Processor Audit Rights Evidence

**Primary Documents Required**:

1. **Audit Rights Policy** (Update: Annually)
   - Audit frequency (annually minimum)
   - Audit scope and methodologies
   - Notice period requirements
   - On-site vs. document review vs. certification acceptance
   - Audit report sharing provisions

2. **Conducted Audits Log** (Update: Per audit)
   - Audit date and scope
   - Auditor identity (internal vs. external)
   - Audit findings summary
   - Processor remediation actions
   - Follow-up audit status

3. **Audit Reports** (Update: Per audit)
   - Executive summary with compliance rating
   - Detailed findings with evidence
   - Risk ratings per finding
   - Processor management response
   - Remediation deadline tracking

4. **Certification Acceptance** (Update: Annually)
   - ISO 27001 certificates reviewed
   - SOC 2 Type II reports reviewed
   - Certificate scope verification
   - Supplemental testing (if scope gaps identified)

**Supporting Documents**:

- Audit engagement letters
- Auditor qualifications documentation
- Processor remediation verification

**Retention**: 7 years per audit
**Format**: PDF/A

---

## Section 8: Governance & Accountability Evidence (Requirements 8.1-8.7)

### 8.1 Privacy Governance Framework Evidence

**Primary Documents Required**:

1. **Privacy Governance Policy** (Update: Annually)
   - Privacy governance structure (committees, roles)
   - Board-level privacy oversight
   - Privacy budget allocation
   - Privacy risk management framework
   - Privacy metrics and KPIs
   - Escalation procedures

2. **Privacy Committee Charter** (Update: Annually)
   - Committee composition (DPO, CISO, Legal, IT, Business)
   - Meeting frequency (quarterly minimum)
   - Responsibilities and authority
   - Decision-making procedures

3. **Privacy Committee Minutes** (Update: Per meeting)
   - Meeting date and attendees
   - Topics discussed (DPIAs, incidents, policy changes)
   - Decisions made with rationale
   - Action items with owners and deadlines

4. **Privacy KPIs Dashboard** (Update: Monthly)
   - Data subject request metrics
   - Privacy incident metrics
   - Training completion rates
   - DPIA completion rates
   - Vendor compliance scores

**Supporting Documents**:

- Board-level privacy reports
- Privacy budget documentation
- Organizational charts showing privacy function

**Retention**: 7 years
**Format**: PDF/A + dashboard exports

---

### 8.2 Privacy Training Evidence

**Primary Documents Required**:

1. **Training Program Documentation** (Update: Annually)
   - Training curriculum (GDPR basics, blockchain-specific, role-based)
   - Training schedules (onboarding, annual refresher, specialized)
   - Training delivery methods (e-learning, instructor-led, workshops)
   - Training assessment methods (quizzes, practical exercises)

2. **Training Materials** (Update: Annually)
   - Presentation slides with version control
   - E-learning modules with screenshots
   - Training videos with transcripts
   - Blockchain privacy case studies
   - GDPR Article 40 Code of Conduct training module

3. **Training Records** (Update: Real-time)
   - Employee ID + training date + course name
   - Assessment scores
   - Completion certificates
   - Refresher training due dates
   - Training attendance logs

4. **Training Effectiveness Metrics** (Update: Quarterly)
   - Training completion rates per department
   - Average assessment scores
   - Privacy incident correlation (trained vs. untrained staff)
   - User feedback on training quality

**Supporting Documents**:

- External training provider credentials
- Training needs assessments
- Training ROI analysis

**Retention**: Employee tenure + 7 years
**Format**: Database + training materials (PDF/SCORM)

---

### 8.3 Privacy Impact Assessments Evidence

**Primary Documents Required**:

1. **DPIA Policy and Procedures** (Update: Annually)
   - DPIA trigger criteria per Article 35(3) and WP248
   - DPIA template per Appendix E
   - DPIA workflow and approval process
   - DPO consultation requirements
   - Supervisory authority consultation (if high residual risk)

2. **Completed DPIAs** (Update: Per high-risk processing)
   - DPIA per Appendix E template
   - Processing description
   - Necessity and proportionality assessment
   - Risk assessment with likelihood/impact scoring
   - Mitigation measures (technical and organizational)
   - Residual risk evaluation
   - DPO consultation and sign-off

3. **DPIA Register** (Update: Continuous)
   - List of all completed DPIAs
   - Processing activity description
   - Risk rating (High, Medium, Low)
   - Review status and next review date (annually minimum)
   - Post-implementation monitoring plan

4. **Supervisory Authority Consultations** (Update: Per consultation)
   - Article 36 prior consultation documentation
   - DPIA and risk assessment submitted to DPA
   - DPA feedback and recommendations
   - Implementation of DPA recommendations
   - DPA approval confirmation

**Supporting Documents**:

- WP248 DPIA List application evidence
- Stakeholder consultation records
- Risk register entries

**Retention**: Duration of processing + 7 years
**Format**: PDF/A per Appendix E template

---

### 8.4 Data Protection by Design & Default Evidence

**Primary Documents Required**:

1. **Privacy by Design Policy** (Update: Annually)
   - Article 25 compliance framework
   - Privacy by Design principles (7 foundational principles by Cavoukian)
   - Privacy by Default settings documentation
   - Privacy engineering practices
   - Privacy review gates in SDLC

2. **System Design Documentation** (Update: Per system)
   - Privacy requirements specification
   - Architecture Decision Records (ADRs) for privacy choices
   - Data minimization implementation
   - Default privacy settings (most protective)
   - User privacy controls (granular consent, access management)

3. **Privacy Reviews in SDLC** (Update: Per project)
   - Privacy requirements review (design phase)
   - Privacy architecture review (development phase)
   - Privacy testing results (QA phase)
   - Privacy sign-off before production deployment
   - Post-deployment privacy monitoring

4. **Privacy by Default Evidence** (Update: Per system)
   - Default settings documentation (consent pre-selected = "No")
   - Privacy-protective defaults verification
   - User opt-in requirements for non-essential processing
   - Privacy setting persistence across sessions

**Supporting Documents**:

- SDLC documentation with privacy gates
- Privacy engineering training records
- User interface design specifications

**Retention**: System lifecycle + 5 years
**Format**: PDF/A + code repository links

---

### 8.5 Data Retention Policy Evidence

**Primary Documents Required**:

1. **Retention Policy Documentation** (Update: Annually)
   - Retention periods per data category
   - Legal obligation retention requirements
   - Retention rationale justifications
   - Automated deletion procedures
   - Exception handling (legal holds, litigation)

2. **Retention Schedule** (Update: Annually)
   - Data category + retention period + deletion method
   - Examples:
     - KYC documents: 5 years post-relationship end (AML regulation)
     - Transaction logs: 7 years (tax/audit requirements)
     - Marketing consents: 24 months without refresh
     - Support tickets: 3 years post-closure
     - On-chain data: Functional deletion via crypto-shredding upon request

3. **Automated Deletion Logs** (Update: Continuous)
   - Deletion job execution logs
   - Records deleted count per data category
   - Deletion method (secure wipe, crypto-shredding)
   - Deletion verification checks
   - Failure alerts and remediation

4. **Manual Review for Retention Extensions** (Update: Per extension)
   - Legal hold notifications
   - Litigation/investigation requirements
   - Data subject notification (if rights impacted)
   - Documented justification per Article 17(3) exceptions

**Supporting Documents**:

- Legal obligations inventory
- Deletion procedure technical specifications
- NIST 800-88 compliance for data sanitization

**Retention**: 7 years (policy documentation)
**Format**: PDF/A + deletion logs (database)

---

### 8.6 Vendor Risk Management Evidence

**Primary Documents Required**:

1. **Vendor Risk Management Policy** (Update: Annually)
   - Vendor risk assessment methodology
   - Risk scoring criteria
   - Due diligence requirements per risk tier
   - Ongoing monitoring procedures
   - Vendor termination criteria

2. **Vendor Risk Assessments** (Update: Annually per vendor)
   - Initial due diligence assessment
   - Annual risk reassessments
   - Risk scoring (High, Medium, Low)
   - Control effectiveness evaluation
   - Remediation action plans

3. **Vendor Performance Monitoring** (Update: Quarterly)
   - SLA compliance metrics
   - Security incident reports
   - Data breach notifications received
   - Data subject rights response timeliness
   - Audit findings and remediation status

4. **Vendor Termination Procedures** (Update: Per termination)
   - Data return or deletion requirements
   - Deletion verification evidence
   - Access revocation confirmation
   - Final audit or certification of data deletion

**Supporting Documents**:

- Vendor contracts with performance standards
- Vendor scorecard reports
- Vendor escalation logs

**Retention**: Duration of relationship + 7 years
**Format**: Database + assessment reports (PDF)

---

### 8.7 Continuous Improvement Evidence

**Primary Documents Required**:

1. **Privacy Improvement Program** (Update: Annually)
   - Annual privacy objectives (SMART goals)
   - Privacy maturity assessment (e.g., AICPA Privacy Maturity Model)
   - Gap analysis and improvement roadmap
   - Resource allocation for improvements
   - Executive approval and oversight

2. **Lessons Learned Register** (Update: Continuous)
   - Privacy incidents and root causes
   - Audit findings and systemic issues
   - Regulatory guidance updates requiring changes
   - Best practices from industry peers
   - Improvement actions implemented

3. **Regulatory Monitoring** (Update: Continuous)
   - EDPB guidance tracking
   - CNIL decisions and recommendations
   - CJEU case law monitoring
   - GDPR Article 40 Code of Conduct updates
   - Impact assessments on current practices

4. **Improvement Metrics** (Update: Quarterly)
   - Privacy incident trend analysis (decreasing over time)
   - Data subject request response time improvements
   - Training completion rate increases
   - Audit finding closure rates
   - Privacy maturity score progression

**Supporting Documents**:

- Executive management reports on privacy improvements
- Board-level privacy strategy reviews
- Benchmarking against industry peers

**Retention**: 7 years
**Format**: PDF/A + metrics dashboard

---

## Section 9: Compliance Verification Evidence (Requirements 9.1-9.4)

### 9.1 Annual Self-Assessment Evidence

**Primary Documents Required**:

1. **Completed Self-Assessment Checklist** (Update: Annually)
   - Appendix B checklist fully completed
   - Evidence references for each requirement
   - Compliance scoring (80%+ threshold)
   - Remediation action plan for gaps
   - Executive sign-off on assessment results

2. **Evidence Package Compilation** (Update: Annually)
   - All evidence documents per this Appendix C
   - Organized by requirement number
   - Index with document names and locations
   - Version control on all documents
   - Digital signatures on critical documents

3. **Gap Remediation Plan** (Update: Annually)
   - Identified compliance gaps
   - Root cause analysis
   - Remediation actions with owners and deadlines
   - Resource allocation for remediation
   - Progress tracking and reporting

**Supporting Documents**:

- DPO review and sign-off on self-assessment
- Management responses to gaps
- Board reporting on compliance status

**Retention**: 7 years
**Format**: PDF/A

---

### 9.2 Monitoring Body Audit Evidence

**Primary Documents Required**:

1. **Monitoring Body Engagement** (Update: Annually)
   - Monitoring Body selection documentation (per Appendix H)
   - Audit scope agreement
   - Audit schedule and timeline
   - Evidence submission to Monitoring Body

2. **Monitoring Body Audit Reports** (Update: Annually)
   - Independent audit report from Monitoring Body
   - Compliance findings per 45 requirements
   - Non-conformities identified
   - Recommendations for improvement
   - Adherence continuation/suspension decision

3. **Non-Conformity Remediation** (Update: Per finding)
   - Remediation action plan
   - Implementation evidence
   - Monitoring Body verification of closure
   - Timeline for remediation completion

**Supporting Documents**:

- Monitoring Body accreditation certificate (per Appendix H)
- Audit work papers (if requested)
- Corrective action verification evidence

**Retention**: 7 years per audit
**Format**: PDF/A

---

### 9.3 Supervisory Authority Cooperation Evidence

**Primary Documents Required**:

1. **DPA Communications Log** (Update: Continuous)
   - Communication date and subject
   - DPA requests (information, investigations, audits)
   - Response submissions with timestamps
   - DPA feedback and decisions
   - Follow-up actions required

2. **Information Requests Response** (Update: Per request)
   - DPA information request documentation
   - Evidence package submitted
   - Response timeline (prompt cooperation)
   - DPA acknowledgment of receipt

3. **Investigation Cooperation** (Update: Per investigation)
   - Investigation notification from DPA
   - Evidence provided to DPA
   - Corrective actions ordered by DPA
   - Implementation evidence
   - DPA closure confirmation

**Supporting Documents**:

- Legal counsel involvement records
- Executive escalation for DPA matters
- Public disclosures (if enforcement actions)

**Retention**: 7 years per matter
**Format**: PDF/A

---

### 9.4 Public Transparency Reporting Evidence

**Primary Documents Required**:

1. **Annual Transparency Report** (Update: Annually)
   - Data subject request statistics (volume, type, response time)
   - Privacy incident summary (non-confidential)
   - Privacy improvements implemented
   - Training completion rates
   - DPA interactions summary
   - Code of Conduct adherence status

2. **Publication Evidence** (Update: Annually)
   - Published transparency report (URL or document)
   - Publication date and version
   - Public accessibility verification
   - Stakeholder communications (email, blog post)

**Supporting Documents**:

- Executive approval of transparency report
- Legal review for confidentiality
- User feedback on transparency reporting

**Retention**: 7 years per report
**Format**: PDF/A + web publication link

---

## Evidence Package Submission Guidelines

### Initial Adherence Application

When applying for Code of Conduct adherence, submit the following to the Monitoring Body:

**Package Contents**:

1. **Covering Letter**
   - Organization introduction
   - Scope of adherence application (which services/operations)
   - Contact information (DPO, Legal, Technical lead)
   - Declaration of completeness and accuracy

2. **Completed Self-Assessment Checklist** (Appendix B)
   - All 45 requirements assessed
   - Compliance score calculation (80%+ required)
   - Evidence references for each requirement

3. **Evidence Documents** (per this Appendix C)
   - Organized by requirement number
   - Index with document names and locations
   - All mandatory documents included
   - Supporting documents as applicable

4. **Gap Remediation Plan** (if score <100%)
   - Identified gaps with root causes
   - Remediation actions with timelines
   - Commitment to achieve full compliance

5. **Executive Attestation**
   - Signed statement from CEO or equivalent
   - Commitment to Code of Conduct adherence
   - Acknowledgment of Monitoring Body oversight
   - Cooperation with supervisory authorities

**Submission Format**:

- Secure electronic submission (encrypted email or secure portal)
- Organized folder structure matching Appendix B section numbering
- Total package size estimate: 200-500 pages depending on organization size
- Submission deadline: Allow 4-6 weeks for Monitoring Body review

---

### Annual Compliance Audit

For annual verification of continued adherence:

**Package Contents**:

1. **Annual Compliance Report**
   - Year-over-year compliance summary
   - Changes in processing activities
   - New risks identified and mitigated
   - Incidents and resolutions
   - Improvements implemented

2. **Updated Self-Assessment Checklist**
   - Refreshed evidence for all 45 requirements
   - Updated compliance score
   - New or changed evidence documents

3. **Updated Evidence Documents**
   - Only changed documents since last audit
   - Change log explaining updates
   - New DPIAs, audits, policies

4. **Continuous Improvement Evidence**
   - Lessons learned implementation
   - Regulatory change responses
   - Privacy maturity improvements

**Submission Timeline**: Within 60 days of adherence anniversary date

---

## Quality Assurance Checklist

Before submitting evidence package, verify:

- [ ] All 45 mandatory requirements have evidence
- [ ] Documents meet format standards (PDF/A, version control, signatures)
- [ ] Retention periods are documented and enforced
- [ ] Update frequencies are met (no outdated documents)
- [ ] Audit trails are complete and tamper-evident
- [ ] All evidence is organized with clear indexing
- [ ] Sensitive information is redacted appropriately (personal data, trade secrets)
- [ ] Digital signatures are valid and verifiable
- [ ] Evidence package is complete per this Appendix C
- [ ] Executive attestation is signed and dated
- [ ] Self-assessment score meets 80% threshold
- [ ] Gap remediation plan is realistic and time-bound (if applicable)

---

## Document Control

**Version History**:

| Version | Date         | Author                             | Changes                             |
| ------- | ------------ | ---------------------------------- | ----------------------------------- |
| 1.0     | January 2026 | Code of Conduct Drafting Committee | Initial release for CNIL submission |

**Approval**:

- **Drafted by**: GDPR Article 40 Code of Conduct Drafting Committee
- **Reviewed by**: Data Protection Officers Working Group
- **Approved by**: [To be completed upon CNIL approval]

**Next Review**: January 2027 or upon CNIL feedback

---

**End of Appendix C**
