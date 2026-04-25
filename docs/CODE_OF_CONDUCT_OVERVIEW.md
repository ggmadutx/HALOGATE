# GDPR Article 40 Code of Conduct - Complete Documentation Package

**Version**: 1.0
**Date**: January 2026
**Status**: Complete documentation package ready for CNIL submission
**Project**: Halogate GDPR Compliance Initiative

---

## Executive Summary

This documentation package constitutes a comprehensive **GDPR Article 40 Code of Conduct for the Blockchain Industry**, designed to provide a practical compliance framework for organizations processing personal data on blockchain and distributed ledger technologies.

### Package Statistics

- **Main Code Document**: 1,456 lines (~90 KB)
- **Supporting Appendices**: 8 documents, 10,279 lines (~357 KB)
- **Total Documentation**: 11,516 lines (~450 KB)
- **Sections Covered**: 9 major sections + 8 appendices
- **Requirements Defined**: 45+ mandatory requirements, 25+ recommended practices

### Regulatory Framework

- **Primary Regulation**: GDPR Articles 40-41 (Codes of Conduct and Monitoring Bodies)
- **Supervisory Authority**: CNIL (Commission Nationale de l'Informatique et des Libertés)
- **Recognition**: Upon CNIL approval, Code will be registered with EDPB and recognized across all EU member states
- **Legal Effect**: Adherence demonstrates appropriate safeguards and creates presumption of compliance

---

## Documentation Structure

### Core Document

#### [GDPR Article 40 Code of Conduct](./gdpr-article-40-code-of-conduct.md)

**Size**: 1,456 lines
**Purpose**: Main Code establishing requirements for blockchain industry GDPR compliance

**Contents**:

1. **Introduction and Scope** (Lines 1-150)
   - Purpose, regulatory framework, applicability
   - Who can/should adhere, exclusions

2. **Data Controller and Processor Obligations** (Lines 151-450)
   - Controller/processor determination in blockchain context
   - Contractual arrangements for joint controllers
   - Processor due diligence requirements

3. **Legal Basis and Purpose Limitation** (Lines 451-580)
   - Appropriate legal bases for blockchain processing
   - Purpose limitation in immutable systems
   - Special category data prohibitions

4. **Data Subject Rights Implementation** (Lines 581-780)
   - Right of access, rectification, erasure, restriction
   - Crypto-shredding for right to erasure
   - Objection and data portability rights
   - Automated decision-making transparency

5. **Data Protection by Design and Default** (Lines 781-920)
   - Privacy-by-design principles for blockchain
   - Technical measures (encryption, pseudonymization)
   - Smart contract security requirements
   - Privacy-preserving technologies (ZKP, MPC)

6. **Security and Breach Notification** (Lines 921-1050)
   - Security measures for blockchain systems
   - Key management and cryptographic controls
   - Breach detection and 72-hour notification
   - Data subject notification requirements

7. **International Data Transfers** (Lines 1051-1230)
   - Transfer mechanisms (SCCs, BCRs, adequacy)
   - Transfer Impact Assessments (mandatory)
   - Supplementary measures for blockchain
   - Monitoring and review obligations

8. **Monitoring and Enforcement** (Lines 1231-1340)
   - Monitoring body role and powers
   - Signatory obligations and compliance
   - Enforcement actions (graduated sanctions)
   - Complaint handling procedures

9. **Code Administration** (Lines 1341-1430)
   - Signatory onboarding process
   - Withdrawal procedures
   - Code revision and amendment process
   - Version control

**Appendices Section** (Lines 1387-1429): References to all eight appendices with locations

---

### Supporting Appendices

All appendices located in: [`docs/coc-appendices/`](./coc-appendices/)

#### [Appendix A: Glossary](./coc-appendices/appendix-a-glossary.md)

**Size**: 661 lines (30 KB)
**Type**: Reference

**Key Definitions**:

- Blockchain technology terms (consensus, nodes, validators, smart contracts)
- Cryptographic concepts (hashing, encryption, ZKP, MPC, crypto-shredding)
- GDPR legal terms (controller, processor, personal data, special categories)
- Data protection principles (lawfulness, fairness, transparency, minimization)

**Usage**: Reference throughout Code and other appendices

---

#### [Appendix B: Compliance Self-Assessment Checklist](./coc-appendices/appendix-b-compliance-self-assessment-checklist.md)

**Size**: 1,074 lines (36 KB)
**Type**: Assessment Tool

**Structure**:

- 45 assessment questions organized by Code section
- Each question maps to specific mandatory or recommended requirement
- Evidence requirements specified for each item
- Risk-level indicators (critical, high, medium, low)
- Scoring methodology and compliance determination

**Primary Users**:

- Organizations assessing Code adherence readiness
- DPOs conducting gap analysis
- Monitoring body reviewing applications

**When to Use**:

- Pre-application self-assessment
- Annual compliance review
- Audit preparation

---

#### [Appendix C: Evidence Package Requirements](./coc-appendices/appendix-c-evidence-package-requirements.md)

**Size**: 2,105 lines (69 KB)
**Type**: Documentation Specifications

**Coverage**:

- Evidence categories by Code requirement (40+ categories)
- Document templates and formats
- Adequacy criteria for each evidence type
- Retention requirements (3-10 years depending on type)
- Submission process and organization
- Quality standards (completeness, currency, authenticity)

**Evidence Types**:

- Policies and procedures
- Technical documentation (architecture, security, crypto-shredding)
- Contractual documentation (DPAs, SCCs, joint controller agreements)
- Assessment reports (DPIAs, TIAs, security audits)
- Operational records (training, incident response, monitoring)
- Privacy notices and data subject communications

**Primary Users**:

- DPOs preparing adherence applications
- Monitoring body auditors
- Compliance teams maintaining documentation

---

#### [Appendix D: Sample Privacy Notice Language](./coc-appendices/appendix-d-sample-privacy-notice-language.md)

**Size**: 834 lines (41 KB)
**Type**: Templates

**Templates Included**:

1. **Public Blockchain Privacy Notice** (e.g., Ethereum, Bitcoin)
   - On-chain data immutability disclosure
   - Pseudonymization explanations
   - Global replication and transfer disclosures

2. **Permissioned Blockchain Privacy Notice** (e.g., Hyperledger, Corda)
   - Network participant identification
   - Access control explanations
   - Data retention in distributed system

3. **Smart Contract Platform Privacy Notice**
   - Automated processing disclosures
   - Contract upgrade procedures
   - Emergency pause mechanisms

4. **Blockchain-Based Identity System Privacy Notice**
   - Credential storage and verification
   - Selective disclosure capabilities
   - Revocation procedures

5. **Supply Chain Tracking Privacy Notice**
   - Product data vs. personal data distinction
   - Multi-party processing disclosures
   - Audit trail transparency

**Modular Sections**:

- Identity and contact of controller
- Purposes and legal basis
- Data categories and sources
- Recipients and international transfers
- Retention periods and erasure (crypto-shredding)
- Data subject rights (adapted for blockchain)
- Automated decision-making
- Right to lodge complaint

**Primary Users**: Legal teams drafting privacy notices, DPOs

---

#### [Appendix E: DPIA Template for Smart Contracts](./coc-appendices/appendix-e-dpia-template-smart-contracts.md)

**Size**: 1,816 lines (55 KB)
**Type**: Assessment Template

**DPIA Sections**:

1. **Metadata and Scope** (Project info, data categories, processing activities)
2. **Necessity and Proportionality** (Legitimate aims, alternatives considered)
3. **Risk Identification** (Smart contract-specific risks: immutability, transparency, autonomy)
4. **Risk Assessment** (Likelihood, severity, overall risk rating)
5. **Privacy by Design Measures** (Technical and organizational safeguards)
6. **Consultation** (Data subjects, DPO, stakeholders)
7. **Residual Risk** (After mitigation measures)
8. **Approval and Sign-off** (DPO recommendation, executive approval)
9. **Post-Deployment Monitoring** (Ongoing risk monitoring, incident tracking)

**Risk Categories Covered**:

- Immutability risks (inability to correct/erase)
- Transparency risks (public data exposure)
- Autonomy risks (automated processing without human control)
- Decentralization risks (no single point of control)
- Smart contract bugs (vulnerabilities, re-entrancy, access control)
- Key management risks (key loss, theft, compromise)
- Governance risks (upgrade mechanisms, emergency responses)

**Output**: Approved DPIA document required before smart contract deployment

**Primary Users**: DPOs, smart contract developers, project managers

---

#### [Appendix F: Crypto-Shredding Technical Specifications](./coc-appendices/appendix-f-crypto-shredding-technical-spec.md)

**Size**: 1,557 lines (55 KB)
**Type**: Technical Implementation Guide

**Specifications Covered**:

**Architecture Patterns**:

1. **On-Chain Crypto-Shredding** (Data encrypted on-chain, keys held off-chain)
2. **Hybrid Approach** (Encrypted hashes on-chain, encrypted data off-chain)
3. **Zero-Knowledge Proofs** (Prove facts without revealing data)

**Technical Requirements**:

- Encryption algorithms (AES-256-GCM, ChaCha20-Poly1305)
- Key sizes and generation (256-bit minimum, CSPRNG)
- Key management infrastructure (HSM, key escrow, key derivation)
- Key deletion procedures (secure overwriting, verification)
- Nonce/IV handling (unique per encryption, never reused)

**Implementation Guidance**:

- Reference implementations (Solidity, Rust, JavaScript)
- Integration with erasure request workflows
- Deletion verification and proof generation
- Performance considerations and gas costs
- Audit requirements

**Security Controls**:

- Access controls for decryption keys
- Multi-signature requirements for key deletion
- Audit logging of key operations
- Key rotation procedures
- Disaster recovery (key backup and escrow)

**Primary Users**: Blockchain architects, cryptography engineers, security teams

---

#### [Appendix G: Transfer Impact Assessment Methodology](./coc-appendices/appendix-g-transfer-impact-assessment.md)

**Size**: 774 lines (30 KB)
**Type**: Assessment Methodology

**Six-Step TIA Process**:

**Step 1: Map Data Transfers**

- Identify data categories, transfer mechanisms, destination countries
- Document transfer volume and frequency
- Identify legal transfer basis (SCCs, BCRs, adequacy, derogations)

**Step 2: Assess Destination Country Legal Framework**

- Constitutional framework and rule of law
- Data protection laws and enforcement
- Surveillance and government access laws
- National security exceptions
- Sector-specific requirements
- Risk rating (Low/Medium/High)

**Step 3: Assess Practical Experience**

- Research enforcement actions and government data requests
- Review transparency reports and judicial precedents
- Assess likelihood and impact of government access
- Overall practical risk rating

**Step 4: Identify Supplementary Measures**

- Technical measures: Encryption (E2E, crypto-shredding), pseudonymization, ZKPs, MPC, homomorphic encryption, data minimization, access controls
- Organizational measures: Contractual protections, transparency obligations, data segregation, audit rights, incident response
- Legal measures: Legal challenges, data localization
- Effectiveness assessment (High/Medium/Low)

**Step 5: Document TIA Conclusion**

- Conclusion A: Transfer permitted without supplementary measures (Low risk destination)
- Conclusion B: Transfer permitted with supplementary measures (Medium/High risk with effective measures)
- Conclusion C: Transfer not permitted (High risk, no effective measures available)
- TIA Conclusion Template with approval workflow

**Step 6: Monitor and Review**

- Ongoing monitoring (legal developments, technical measures, incidents)
- Triggered reviews (new laws, breaches, DPA actions)
- Annual comprehensive review
- Annual Review Report Template

**Blockchain-Specific Considerations**:

- Global node distribution (unknown or uncontrollable locations)
- Public blockchain (global transfer by default)
- Private/permissioned blockchain (node location control)
- Smart contract processing (distributed computation)

**Primary Users**: DPOs, legal counsel, compliance officers

---

#### [Appendix H: Monitoring Body Selection Criteria](./coc-appendices/appendix-h-monitoring-body-criteria.md)

**Size**: 1,002 lines (41 KB)
**Type**: Governance Requirements

**Accreditation Criteria** (Article 41 GDPR):

**Category 1: Organizational Structure**

- Legal form (non-profit, association, foundation preferred)
- Independence (no conflicts with blockchain industry/signatories)
- Governance (board composition, advisory committees, decision-making)
- Financial sustainability (diversified funding, reserves)

**Category 2: Expertise and Resources**

- Technical expertise: Blockchain (protocols, smart contracts, consensus), cryptography (encryption, ZKP, MPC), privacy-enhancing technologies
- Data protection expertise: GDPR (all articles), specialized topics (DPIAs, TIAs, erasure), sector-specific regulations
- Audit capabilities: Audit methodologies, investigation skills, technical audit tools
- Staffing: 10-15 FTE for initial operations (DPOs, blockchain experts, auditors, legal counsel)
- Technology infrastructure: Case management, blockchain monitoring, secure storage

**Category 3: Procedures**

- Signatory application and approval (6-stage process, 60-day timeline)
- Ongoing monitoring (annual self-assessments, risk-based audits, continuous monitoring)
- Complaint handling (5-stage process, 90-day resolution)
- Enforcement (graduated sanctions: advisory, corrective action, conditional, suspension, revocation)
- Code review and amendment (annual review, consultation process)

**Category 4: Transparency and Accountability**

- Public transparency (website, signatory register, complaint statistics, annual reports)
- Accountability to CNIL (annual reporting, incident reporting, accreditation renewal)
- Data subject rights (monitoring body as controller, privacy notice, DSR procedures)

**Selection Process** (5 phases):

1. Call for expressions of interest (90-day submission period)
2. Detailed application (comprehensive documentation)
3. Candidate evaluation (scored assessment, minimum 70%)
4. Provisional selection and development (3-6 months, gap remediation)
5. CNIL accreditation (formal application, 6-12 month review)

**Fee Structure**:

- Application fee: €2,000-10,000 (complexity-based)
- Annual adherence fee: €5,000-50,000 (size and risk-based)
- Audit fees: €500-5,000/day (for triggered audits)
- Discounts: Non-profits (30%), startups (50%), financial hardship waivers

**Primary Users**: Code steering committee, monitoring body candidates, CNIL

---

## Use Cases and Personas

### For Organizations Considering Code Adherence

**Persona**: CEO or Executive Leadership
**Goal**: Understand what Code adherence requires and business benefits

**Recommended Reading Order**:

1. This Overview (CODE_OF_CONDUCT_OVERVIEW.md)
2. Main Code Sections 1-2 (Introduction, Scope, Applicability)
3. Appendix B (Self-Assessment Checklist) - high-level review
4. Main Code Section 9 (Administration - onboarding process)

**Key Questions Answered**:

- Is my organization in scope?
- What are the mandatory requirements?
- What resources are needed?
- What are the benefits of adherence?
- What is the application process?

---

### For Data Protection Officers (DPOs)

**Persona**: DPO or Privacy Professional
**Goal**: Assess compliance readiness and prepare adherence application

**Recommended Reading Order**:

1. Main Code (complete read, focus on mandatory requirements)
2. Appendix B (Self-Assessment Checklist) - conduct thorough assessment
3. Appendix C (Evidence Package Requirements) - identify documentation gaps
4. Appendix E (DPIA Template) - prepare DPIAs for smart contracts
5. Appendix G (TIA Methodology) - conduct transfer impact assessments
6. Appendix D (Privacy Notices) - update transparency obligations

**Key Deliverables**:

- Completed self-assessment with gap analysis
- Evidence package preparation plan
- DPIAs for all smart contracts
- TIAs for international transfers
- Updated privacy notices
- Implementation roadmap for any gaps

**Timeline**: 3-6 months from gap analysis to application submission

---

### For Technical Teams

**Persona**: Blockchain Architect or Smart Contract Developer
**Goal**: Implement privacy-by-design and technical compliance measures

**Recommended Reading Order**:

1. Main Code Section 5 (Data Protection by Design and Default)
2. Appendix F (Crypto-Shredding Technical Spec) - implement erasure capability
3. Appendix E (DPIA Template) - understand smart contract risk assessment
4. Main Code Section 6 (Security and Breach Notification)
5. Appendix A (Glossary) - technical term reference

**Key Deliverables**:

- Crypto-shredding implementation
- Privacy-preserving technology integration (ZKP, MPC if applicable)
- Smart contract security controls
- Key management infrastructure
- Security audit reports

**Critical Specifications**:

- Encryption: AES-256-GCM or ChaCha20-Poly1305
- Key Management: HSM-backed, secure deletion procedures
- Smart Contracts: Audited by third-party, formal verification where possible
- Access Controls: Role-based, multi-signature for sensitive operations

---

### For Legal Counsel

**Persona**: In-House or External Legal Advisor
**Goal**: Ensure legal compliance and manage contractual relationships

**Recommended Reading Order**:

1. Main Code Sections 2-3 (Controller/Processor Obligations, Legal Basis)
2. Main Code Section 7 (International Data Transfers)
3. Appendix G (TIA Methodology) - conduct legal analysis
4. Appendix D (Privacy Notices) - draft transparency documentation
5. Main Code Section 4 (Data Subject Rights) - understand rights implementation

**Key Deliverables**:

- Controller/processor determinations
- Joint controller agreements (if applicable)
- Data processing agreements with processors
- Legal basis documentation
- Transfer mechanism implementation (SCCs, BCRs)
- Completed TIAs with legal analysis
- Privacy notices compliant with Articles 13-14

---

### For Monitoring Body Candidates

**Persona**: Prospective Monitoring Body
**Goal**: Understand accreditation requirements and prepare application

**Recommended Reading Order**:

1. Main Code Section 8 (Monitoring and Enforcement)
2. Appendix H (Monitoring Body Selection Criteria) - complete review
3. All other appendices - understand what monitoring body will oversee
4. Main Code Section 9 (Code Administration)

**Key Requirements**:

- Independence and governance structure
- Data protection and blockchain expertise
- Operational procedures (application, audit, complaint, enforcement)
- Resources (10-15 FTE, technology infrastructure, budget)
- CNIL accreditation readiness

**Timeline**: 12-18 months from expression of interest to CNIL accreditation

---

## Implementation Roadmap

### Phase 1: Assessment (Months 1-2)

**Activities**:

- Executive briefing and decision to pursue adherence
- Conduct self-assessment using Appendix B
- Identify gaps against mandatory requirements
- Assess resource requirements (budget, staffing, technology)

**Deliverables**:

- Completed self-assessment
- Gap analysis report
- Implementation plan and budget
- Executive approval to proceed

**Key Roles**: Executive leadership, DPO, legal counsel

---

### Phase 2: Planning and Design (Months 2-4)

**Activities**:

- Document current data processing activities (Article 30 records)
- Conduct DPIAs for smart contracts (Appendix E)
- Conduct TIAs for international transfers (Appendix G)
- Design privacy-by-design architecture (crypto-shredding, pseudonymization)
- Draft policies and procedures
- Plan contractual arrangements (joint controllers, processors)

**Deliverables**:

- Records of processing activities
- Completed DPIAs with DPO approval
- Completed TIAs with legal counsel sign-off
- Privacy-by-design specifications
- Policy suite (data protection, security, breach response, DSR handling)
- Contractual templates (DPAs, joint controller agreements)

**Key Roles**: DPO, legal counsel, technical architects, security team

---

### Phase 3: Implementation (Months 4-9)

**Activities**:

- Implement crypto-shredding (Appendix F specifications)
- Deploy privacy-preserving technologies (if applicable: ZKP, MPC)
- Implement access controls and security measures
- Execute contracts with joint controllers and processors
- Deploy updated privacy notices (Appendix D templates)
- Implement DSR handling procedures
- Conduct training (staff, developers, data processors)
- Deploy monitoring and logging infrastructure

**Deliverables**:

- Crypto-shredding implementation (code + key management)
- Security controls implementation
- Executed contracts (DPAs, joint controller agreements, SCCs)
- Published privacy notices
- DSR request portal and procedures
- Training completion records
- Monitoring dashboards

**Key Roles**: Development team, security engineers, legal counsel, DPO, operations

---

### Phase 4: Evidence Preparation (Months 9-11)

**Activities**:

- Compile evidence package per Appendix C
- Conduct security audit (third-party preferred)
- Conduct code audit for smart contracts
- Document all technical implementations
- Prepare evidence index and organization
- Internal review and quality check

**Deliverables**:

- Complete evidence package (40+ document categories)
- Third-party security audit report
- Smart contract audit report
- Technical documentation
- Evidence index
- Quality assurance sign-off

**Key Roles**: DPO (lead), legal counsel, technical leads, auditors

---

### Phase 5: Application and Onboarding (Months 11-12)

**Activities**:

- Submit adherence application to monitoring body
- Respond to monitoring body information requests
- Undergo initial compliance verification (audit if required)
- Address any gaps identified by monitoring body
- Execute monitoring agreement
- Publish Code adherence in privacy notices

**Deliverables**:

- Submitted application with evidence package
- Responses to monitoring body queries
- Remediation of any gaps
- Executed monitoring agreement
- Updated privacy notices claiming Code adherence
- Listing on monitoring body public register

**Key Roles**: DPO, legal counsel, executive sponsor

**Outcome**: Approved Code signatory

---

### Phase 6: Ongoing Compliance (Annual)

**Activities**:

- Annual self-assessment (Appendix B)
- Annual DPIA reviews (Appendix E)
- Annual TIA reviews (Appendix G)
- Monitoring body audits (risk-based frequency)
- Policy and procedure updates
- Training refreshers
- Breach notification (if incidents occur)
- Code revision participation

**Deliverables**:

- Annual self-assessment submission
- Updated DPIAs and TIAs
- Audit cooperation and remediation (if needed)
- Updated policies
- Training records
- Incident reports (if applicable)

**Key Roles**: DPO, compliance team, technical team, legal counsel

---

## Benefits of Code Adherence

### Regulatory Benefits

1. **Presumption of Compliance**: GDPR Article 40(5) states adherence to approved Code demonstrates appropriate safeguards
2. **Reduced Supervisory Authority Scrutiny**: CNIL and other DPAs will give deference to Code signatories
3. **Cross-Border Recognition**: Code recognized in all EU member states upon EDPB registration
4. **Clear Compliance Roadmap**: Removes ambiguity about blockchain GDPR requirements
5. **Transfer Mechanism**: Code adherence can support adequacy assessment for international transfers

### Business Benefits

1. **Competitive Advantage**: Differentiation as privacy-conscious blockchain operator
2. **Customer Trust**: Demonstrable commitment to data protection
3. **Risk Mitigation**: Reduced likelihood of GDPR enforcement actions (fines up to €20M or 4% global revenue)
4. **Procurement Edge**: Public sector and enterprises increasingly require GDPR compliance evidence
5. **Insurance**: Potentially lower cyber insurance premiums

### Operational Benefits

1. **Standardization**: Common framework across blockchain industry
2. **Best Practices**: Access to templates, guides, and technical specifications
3. **Community**: Network of Code signatories for knowledge sharing
4. **Monitoring Body Support**: Guidance and compliance assistance
5. **Innovation Enablement**: Clear requirements allow focus on product development

---

## Next Steps

### For Organizations

1. **Initial Review**: Read this overview and Main Code Sections 1-2
2. **Assessment**: Complete Appendix B self-assessment (at least high-level)
3. **Decision**: Determine if Code adherence is appropriate and feasible
4. **Planning**: If pursuing, develop implementation plan and budget
5. **Execution**: Follow Phase 1-6 roadmap above
6. **Application**: Submit to monitoring body (once Code approved by CNIL)

### For Code Steering Committee

1. **Monitoring Body Selection**: Initiate Phase 1 (Call for Expressions of Interest)
2. **CNIL Submission**: Submit Code and monitoring body accreditation application
3. **Stakeholder Engagement**: Consult with blockchain industry, DPAs, civil society
4. **Marketing**: Promote Code to potential signatories
5. **Registration**: Upon CNIL approval, register with EDPB

### For Monitoring Body Candidates

1. **Review Appendix H**: Thoroughly assess accreditation criteria
2. **Self-Assessment**: Determine if organization meets requirements
3. **Expression of Interest**: Submit when call is published
4. **Preparation**: If shortlisted, prepare comprehensive application
5. **CNIL Application**: Work with Code steering committee on accreditation

---

## Document Maintenance

**Ownership**: Halogate Project / Code of Conduct Steering Committee
**Review Cycle**: Annual review of all documents
**Amendment Process**: Per Main Code Section 9.3

**Update Triggers**:

- CNIL feedback during accreditation process
- EDPB guidance or CJEU case law
- Technological developments (new blockchain protocols, cryptographic techniques)
- Signatory feedback and practical experience
- Monitoring body recommendations

**Version Control**:

- All documents maintained in git repository
- Semantic versioning (major.minor.patch)
- Change logs maintained for each document
- Public version history for transparency

---

## Contact and Support

**Code of Conduct Inquiries**: coc@halogate.io
**Project Website**: [To be established]
**CNIL**: https://www.cnil.fr/en/codes-conduct
**EDPB Guidelines**: https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-12019-codes-conduct-and-monitoring-bodies_en

---

## Disclaimer

This Code of Conduct is submitted for CNIL approval under GDPR Article 40. Until approved by CNIL and registered with EDPB, this Code has no legal effect. Organizations may use this documentation package for internal compliance purposes, but cannot claim "Code adherence" until formal signatory status is achieved.

This documentation is provided for informational purposes and does not constitute legal advice. Organizations should consult with qualified legal counsel regarding their specific GDPR compliance obligations.

---

**Document Control**

| Metadata      | Value                            |
| ------------- | -------------------------------- |
| Document Type | Overview and Navigation Guide    |
| Version       | 1.0                              |
| Date          | January 17, 2026                 |
| Status        | Complete                         |
| Author        | Halogate GDPR Compliance Team    |
| Approver      | Code Steering Committee          |
| Next Review   | January 2027                     |
| Location      | docs/CODE_OF_CONDUCT_OVERVIEW.md |

---

_End of Overview Document_
