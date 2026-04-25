# GDPR Article 40 Code of Conduct for the Blockchain Industry

**Version 1.0**
**Date: January 2026**
**Prepared by: Halogate Compliance Platform**
**Submitted to: Commission Nationale de l'Informatique et des Libertés (CNIL)**

---

## Executive Summary

This Code of Conduct establishes the first comprehensive privacy framework specifically designed for blockchain and distributed ledger technology operations within the European Union. Developed pursuant to GDPR Article 40, this Code provides sector-specific guidance for implementing data protection requirements in the unique technical context of blockchain systems.

### Key Innovation

Blockchain technology presents unprecedented challenges for GDPR compliance due to its fundamental characteristic of data immutability. This Code addresses these challenges through novel technical and organizational measures, including:

- **Crypto-shredding** as an approved method for achieving "right to erasure" compliance
- **On-chain/off-chain data segregation** standards for privacy by design
- **Wallet address classification** framework for personal data determination
- **Smart contract privacy controls** for automated processing
- **Cross-chain data subject rights** implementation procedures

### Scope of Application

This Code applies to all blockchain industry participants operating within or targeting the European Union, including:

- Cryptocurrency exchanges (centralized and decentralized)
- DeFi protocol operators
- NFT marketplace operators
- Decentralized Autonomous Organizations (DAOs)
- Cryptocurrency wallet providers
- Blockchain infrastructure providers
- Stablecoin issuers
- Layer 2 scaling solution providers

### Strategic Alignment

This Code aligns with and complements the Markets in Crypto-Assets (MiCA) Regulation and Digital Operational Resilience Act (DORA), providing integrated privacy standards for the evolving EU crypto-asset regulatory framework.

### Binding Requirements

**Total Requirements: 45**

- Mandatory Requirements: 40
- Recommended Requirements: 5

All signatories must implement 100% of mandatory requirements within 12 months of Code approval. Recommended requirements represent industry best practices.

---

## Table of Contents

1. [Introduction](#introduction)
2. [Legal Basis and Objectives](#legal-basis-and-objectives)
3. [Definitions](#definitions)
4. [Section 1: Scope & Applicability](#section-1-scope--applicability)
5. [Section 2: Data Subject Rights in Blockchain Context](#section-2-data-subject-rights-in-blockchain-context)
6. [Section 3: Crypto-Shredding Implementation Standards](#section-3-crypto-shredding-implementation-standards)
7. [Section 4: On-Chain vs Off-Chain Data Handling](#section-4-on-chain-vs-off-chain-data-handling)
8. [Section 5: Wallet Address as Personal Data](#section-5-wallet-address-as-personal-data)
9. [Section 6: Smart Contract Privacy Controls](#section-6-smart-contract-privacy-controls)
10. [Section 7: Cross-Border Data Transfers (MiCA Alignment)](#section-7-cross-border-data-transfers-mica-alignment)
11. [Monitoring and Enforcement](#monitoring-and-enforcement)
12. [Signatory Obligations](#signatory-obligations)
13. [Revision Procedures](#revision-procedures)
14. [Appendices](#appendices)

---

## Introduction

The blockchain industry operates at the frontier of technological innovation and regulatory compliance. While blockchain technology offers transformative potential for financial services, digital ownership, and decentralized governance, its fundamental characteristics—particularly data immutability—present novel challenges for GDPR compliance.

### Background

The General Data Protection Regulation (EU) 2016/679 establishes comprehensive data protection requirements applicable to all processing of personal data within the EU. Article 40 enables industry associations and other bodies to draft codes of conduct providing sector-specific guidance for GDPR compliance. Once approved by a competent supervisory authority, these codes offer regulatory clarity and demonstrate compliance commitment.

### The Blockchain Privacy Challenge

Traditional GDPR compliance mechanisms assume data can be modified or deleted. Blockchain technology, by design, creates permanent, immutable records. This tension requires innovative approaches that respect both blockchain's technical architecture and individuals' fundamental privacy rights.

Key challenges addressed by this Code:

1. **Immutability vs. Right to Erasure**: How can blockchain operators satisfy Article 17 (right to erasure) when on-chain data cannot be deleted?

2. **Pseudonymity vs. Personal Data**: When do pseudonymous wallet addresses constitute personal data requiring full GDPR protection?

3. **Decentralization vs. Controller/Processor**: How are GDPR roles determined in decentralized networks without central authority?

4. **Cross-Border vs. Data Localization**: How can global, distributed networks comply with data transfer restrictions?

5. **Automated Processing vs. Human Oversight**: How can smart contracts provide meaningful human intervention in automated decisions?

### Solution Framework

This Code establishes practical solutions validated through industry consultation:

- **Crypto-shredding** enables GDPR-compliant erasure through cryptographic key destruction
- **Data minimization** keeps personal data off-chain wherever technically possible
- **Hybrid architectures** combine blockchain immutability with traditional database flexibility
- **Privacy-enhancing technologies** (zero-knowledge proofs, homomorphic encryption) enable privacy-preserving verification
- **Clear governance** assigns GDPR responsibilities even in decentralized contexts

---

## Legal Basis and Objectives

### Legal Basis

This Code of Conduct is established pursuant to:

- **GDPR Article 40**: Codes of conduct
- **GDPR Article 41**: Monitoring of approved codes of conduct
- **GDPR Recitals 98-99**: Encourage drawing up of codes of conduct

Upon approval by the Commission Nationale de l'Informatique et des Libertés (CNIL) as competent supervisory authority, this Code will be registered with the European Data Protection Board (EDPB) and recognized across all EU member states.

### Objectives

1. **Regulatory Clarity**: Provide blockchain industry participants with clear, practical guidance for GDPR compliance within technical constraints

2. **Privacy by Design**: Establish privacy-first architectural standards for blockchain systems processing personal data

3. **Data Subject Rights**: Enable meaningful exercise of GDPR rights despite blockchain immutability

4. **Supervisory Cooperation**: Create consistent framework for supervisory authorities to assess blockchain privacy compliance

5. **Innovation Enablement**: Support continued blockchain innovation while ensuring robust data protection

6. **MiCA Integration**: Align privacy standards with EU crypto-asset regulatory framework

7. **Industry Leadership**: Position EU blockchain industry as global privacy excellence leader

### Benefits of Adherence

Signatories demonstrate commitment to privacy excellence and gain:

- Pre-approved compliance framework reducing regulatory uncertainty
- Potential transfer mechanism for cross-border data flows
- Competitive differentiation through privacy certification
- Reduced enforcement risk through proactive compliance
- Industry voice in ongoing privacy standard development

---

## Definitions

For purposes of this Code, the following terms have the meanings specified:

**Blockchain**: A distributed ledger system using cryptographic linking to create an immutable chain of transaction records across a decentralized network.

**Centralized Cryptocurrency Exchange (CEX)**: A service provider operating a custodial trading platform for crypto-assets with central control over user funds and transaction execution.

**Crypto-Shredding**: The practice of rendering personal data permanently inaccessible by destroying cryptographic keys used to encrypt that data, achieving functional equivalence to data deletion.

**Cryptocurrency**: A digital representation of value secured by cryptographic techniques and recorded on a blockchain.

**DAO (Decentralized Autonomous Organization)**: An organization governed by smart contracts and token holder voting without traditional hierarchical management.

**Data Controller**: As defined in GDPR Article 4(7), the natural or legal person which determines the purposes and means of the processing of personal data.

**Data Processor**: As defined in GDPR Article 4(8), a natural or legal person which processes personal data on behalf of the controller.

**Data Subject**: As defined in GDPR Article 4(1), an identified or identifiable natural person.

**Decentralized Finance (DeFi)**: Financial applications and services built on blockchain networks enabling peer-to-peer financial transactions without traditional intermediaries.

**NFT (Non-Fungible Token)**: A unique, non-interchangeable cryptographic token representing ownership of a specific digital or physical asset.

**Off-Chain Data**: Personal data stored in traditional databases, cloud storage, or other systems external to the blockchain but potentially linked to on-chain records.

**On-Chain Data**: Data written directly to a blockchain as part of transaction records, smart contract storage, or event logs, typically immutable once confirmed.

**Personal Data**: As defined in GDPR Article 4(1), any information relating to an identified or identifiable natural person.

**Privacy-Enhancing Technology (PET)**: Technical measures that protect personal data by minimizing processing, enabling selective disclosure, or preventing unnecessary identification.

**Smart Contract**: Self-executing code deployed on a blockchain that automatically processes transactions according to predefined rules without human intervention.

**Stablecoin**: A cryptocurrency designed to maintain stable value relative to a reference asset (typically fiat currency).

**Wallet Address**: A cryptographic public key or derived address used to identify blockchain accounts and receive transactions.

**Zero-Knowledge Proof (ZKP)**: A cryptographic method enabling one party to prove to another that a statement is true without revealing any information beyond the validity of the statement.

---

## Section 1: Scope & Applicability

### 1.1 Covered Entities

This Code of Conduct applies to all blockchain and distributed ledger technology operators within the European Union, including but not limited to:

- **Centralized cryptocurrency exchanges (CEX)**: Platforms providing custodial crypto-asset trading services
- **Decentralized finance (DeFi) protocol operators**: Entities controlling or influencing DeFi smart contract deployment and governance
- **Non-fungible token (NFT) marketplace operators**: Platforms facilitating NFT creation, sale, and transfer
- **Decentralized Autonomous Organizations (DAOs)**: When processing personal data through their operations or governance
- **Cryptocurrency wallet providers**: Both custodial and non-custodial wallet services
- **Blockchain infrastructure providers**: Node operators, validator services, RPC providers
- **Stablecoin issuers and operators**: Entities issuing or managing stablecoin protocols
- **Layer 2 scaling solution providers**: Operators of rollups, sidechains, and other scaling technologies

### 1.2 Geographic Scope

This Code applies to the processing of personal data:

- In the context of activities of an establishment of a controller or processor in the EU (GDPR Article 3(1))
- Of data subjects in the EU by controllers or processors not established in the EU where activities relate to offering goods/services or monitoring behavior (GDPR Article 3(2))

### 1.3 Complementary Regulations

This Code complements and does not replace obligations under:

- Markets in Crypto-Assets (MiCA) Regulation
- Digital Operational Resilience Act (DORA)
- Anti-Money Laundering Directives (5AMLD, 6AMLD)
- ePrivacy Directive
- Network and Information Systems (NIS2) Directive

### Binding Requirements

#### Requirement 1.1: Service Documentation [MANDATORY]

**Description**: Signatories must clearly document which blockchain activities fall under their operational scope.

**Implementation Guidance**:
Maintain a comprehensive registry of all blockchain-related services offered, including:

- Blockchain networks supported (with chain identifiers)
- Smart contract addresses deployed or controlled
- Services provided (trading, lending, staking, etc.)
- Personal data categories processed
- Legal basis for each processing activity

**Evidence Requirements**:

- Service catalog with version control
- Blockchain activity register updated quarterly
- Chain address inventory with ownership documentation
- Annual compliance attestation

#### Requirement 1.2: Controller/Processor Relationships [MANDATORY]

**Description**: Establish data controller/processor relationships for all blockchain operations.

**Implementation Guidance**:
Map comprehensive data flows between on-chain and off-chain components, clearly identifying:

- Controller responsibilities for each processing activity
- Processor relationships and contractual arrangements
- Joint controller arrangements where applicable
- Justification for controller/processor determinations

**Evidence Requirements**:

- Data flow diagrams with controller/processor labels
- Article 28 processor agreements for all processor relationships
- ROPA entries documenting controller determinations
- Joint controller agreements per Article 26 where applicable

#### Requirement 1.3: Jurisdictional Analysis [MANDATORY]

**Description**: Identify jurisdictional applicability for cross-border blockchain operations.

**Implementation Guidance**:
Document:

- Geographic scope of services (countries where offered)
- Location of data subjects
- Establishment locations
- Applicable DPA jurisdictions
- Lead supervisory authority determination per Article 56

**Evidence Requirements**:

- Comprehensive jurisdictional analysis
- Lead supervisory authority determination memo
- Cross-border processing inventory
- DPA notification documentation where required

#### Requirement 1.4: Privacy Notice [MANDATORY]

**Description**: Maintain public-facing privacy notice specific to blockchain operations.

**Implementation Guidance**:
Privacy notice must clearly explain:

- Blockchain data immutability and erasure limitations
- Wallet address collection and linking practices
- On-chain data visibility and permanence
- Data subject rights and their limitations
- Crypto-shredding mechanisms where applicable
- Cross-border data transfer arrangements

**Evidence Requirements**:

- Current privacy notice with blockchain-specific sections
- User acknowledgment mechanisms (checkboxes, consent flows)
- Notice update logs with change tracking
- Multi-language versions where serving non-English data subjects

#### Requirement 1.5: Data Protection Officer [MANDATORY]

**Description**: Designate Data Protection Officer or equivalent privacy function with blockchain expertise.

**Implementation Guidance**:
DPO (or equivalent privacy lead) must have:

- Technical understanding of blockchain architecture
- Knowledge of GDPR requirements and DPA guidance
- Familiarity with crypto-asset regulatory landscape
- Independence and adequate resources to perform functions

**Evidence Requirements**:

- DPO designation letter per Article 37
- DPO qualification documentation (certifications, training)
- Blockchain-specific training records
- Contact publication per Article 37(7)

#### Requirement 1.6: Records of Processing Activities [MANDATORY]

**Description**: Establish Records of Processing Activities (ROPA) specifically for blockchain operations.

**Implementation Guidance**:
ROPA must clearly distinguish:

- On-chain vs off-chain processing activities
- Controller vs processor roles for each activity
- Categories of personal data processed
- Data subject categories
- Processing purposes and legal basis
- Recipients and cross-border transfers
- Retention periods and deletion procedures
- Technical and organizational security measures

**Evidence Requirements**:

- Complete ROPA documentation per Article 30
- Quarterly ROPA reviews and updates
- Update logs with change justifications
- Management approval of ROPA accuracy

#### Requirement 1.7: Privacy Governance Framework [MANDATORY]

**Description**: Implement privacy governance framework with board-level oversight.

**Implementation Guidance**:
Establish:

- Privacy committee or designated executive responsible for CoC compliance
- Privacy risk assessment procedures
- Privacy budget and resource allocation
- Privacy metrics and KPI tracking
- Escalation procedures for privacy incidents
- Regular board reporting on privacy compliance

**Evidence Requirements**:

- Privacy governance charter with board approval
- Privacy committee meeting minutes (quarterly minimum)
- Executive accountability documentation (job descriptions, performance objectives)
- Board-level privacy reports (annual minimum)

---

## Section 2: Data Subject Rights in Blockchain Context

### 2.1 Overview

Blockchain immutability presents unique challenges for GDPR data subject rights. This section establishes standards for implementing these rights within technical constraints while ensuring meaningful protection.

### 2.2 Right of Access (Article 15)

Data subjects must receive comprehensive access to both on-chain and off-chain personal data, including:

- Complete transaction histories linked to their wallet addresses
- All off-chain account data and KYC records
- Wallet address associations and linkages
- Behavioral profiles and risk scores
- Automated decision logic and significance

### 2.3 Right to Rectification (Article 16)

While on-chain data cannot be modified due to immutability, signatories must:

- Implement corrective mechanisms through off-chain annotations
- Maintain supplementary records documenting data corrections
- Provide transparent disclosure of inability to modify on-chain data
- Update off-chain records to reflect accurate information

### 2.4 Right to Erasure (Article 17)

Signatories must implement crypto-shredding for off-chain data and:

- Maintain clear documentation of on-chain erasure technical limitations
- Provide transparent disclosure to data subjects about immutability constraints
- Implement alternative measures (key destruction, de-indexing) where direct deletion impossible
- Document erasure exception applicability per Article 17(3)

### 2.5 Right to Portability (Article 20)

Blockchain data must be exportable in machine-readable formats including:

- Full transaction histories in structured format (JSON, CSV, XML)
- Associated metadata and timestamps
- Off-chain account data
- Data mappings between on-chain and off-chain records

### Binding Requirements

#### Requirement 2.1: Unified DSAR Portal [MANDATORY]

**Description**: Implement unified Data Subject Access Request portal covering both on-chain and off-chain data.

**Implementation Guidance**:
Portal must support:

- Wallet address-based identity verification
- Multi-chain data aggregation
- Consolidated data exports in machine-readable formats
- Request tracking and status updates
- Secure delivery mechanisms

**Evidence Requirements**:

- DSAR portal documentation and user guides
- Identity verification procedures
- Sample DSAR response packages
- Portal testing and security assessment reports

#### Requirement 2.2: Response Timeline [MANDATORY]

**Description**: Establish 30-day maximum response time for all blockchain-related DSARs.

**Implementation Guidance**:

- Implement automated request intake and tracking
- Establish escalation procedures for complex requests
- Track response times with compliance metrics
- Provide extension notifications where complexity justifies per Article 12(3)

**Evidence Requirements**:

- DSAR logs with timestamps showing compliance
- Escalation procedures documentation
- Monthly compliance metrics reports
- Extension justification documentation where applicable

#### Requirement 2.3: Limitation Disclosure [MANDATORY]

**Description**: Provide transparent disclosure of technical limitations affecting rights implementation.

**Implementation Guidance**:
Create standardized disclosure templates explaining:

- Blockchain immutability constraints on erasure/rectification
- On-chain data visibility limitations
- Cross-chain complications
- Alternative measures implemented (crypto-shredding, de-indexing)
- Exception applicability (Article 17(3), Article 20(3))

**Evidence Requirements**:

- Disclosure templates for each GDPR right
- User communications showing template usage
- Staff training materials on limitation explanations
- Feedback mechanisms for data subject understanding

#### Requirement 2.4: Key Rotation for Erasure [RECOMMENDED]

**Description**: Implement cryptographic key rotation for erasure requests where applicable.

**Implementation Guidance**:
Where encryption keys control access to personal data:

- Implement granular key architectures enabling selective key destruction
- Document key destruction procedures
- Generate cryptographic proof of key destruction
- Maintain audit logs of key lifecycle events

**Evidence Requirements**:

- Key management procedures and architecture documentation
- Key destruction certificates
- Audit logs of key operations
- Annual key management audit reports

#### Requirement 2.5: Portability Formats [MANDATORY]

**Description**: Provide machine-readable data export format for portability requests.

**Implementation Guidance**:
Export must include:

- Structured format (JSON, CSV, or XML) with documented schema
- Both on-chain transaction data and off-chain account data
- Metadata (timestamps, chain identifiers, transaction hashes)
- Data dictionaries explaining field meanings
- Instructions for data reuse

**Evidence Requirements**:

- Export format specifications and schemas
- Sample exports demonstrating completeness
- Portability procedures documentation
- Format testing and validation reports

#### Requirement 2.6: Automated Decision Objection [MANDATORY]

**Description**: Implement objection mechanisms for automated decision-making and profiling.

**Implementation Guidance**:
Allow data subjects to:

- Object to wallet address analytics and profiling
- Object to automated risk scoring
- Object to automated compliance decisions
- Request human review of automated decisions
- Receive explanation of decision logic per Article 22

**Evidence Requirements**:

- Objection procedures and request forms
- Manual review processes documentation
- Automated decision registers
- Human review decision logs

---

## Section 3: Crypto-Shredding Implementation Standards

### 3.1 Overview

Crypto-shredding is the CNIL-approved method for achieving GDPR erasure compliance where direct deletion is technically impossible. This section establishes minimum technical and organizational standards.

### 3.2 Technical Definition

Crypto-shredding involves:

1. Encrypting personal data with strong cryptographic keys
2. Storing encrypted data (on-chain or off-chain)
3. Upon erasure request, securely destroying the encryption keys
4. Rendering encrypted data permanently inaccessible (functional deletion)

### 3.3 Minimum Technical Requirements

- **Encryption Standard**: AES-256 or equivalent strength
- **Key Storage**: Hardware Security Module (HSM) or equivalent secure element
- **Key Segregation**: Separate keys per data subject or data category
- **Key Lifecycle**: Documented generation, storage, rotation, destruction procedures
- **Cryptographic Proof**: Verifiable certificates of key destruction

### Binding Requirements

#### Requirement 3.1: Encryption Standard [MANDATORY]

**Description**: Implement AES-256 or equivalent encryption for all off-chain personal data linked to blockchain addresses.

**Implementation Guidance**:

- Use envelope encryption with separate data keys and key-encryption keys
- Implement key rotation schedules (minimum annual)
- Document encryption architecture and key hierarchy
- Use industry-standard cryptographic libraries (avoid custom cryptography)

**Evidence Requirements**:

- Encryption architecture documentation
- Key hierarchy diagrams
- Algorithm specifications and justifications
- Cryptographic library audit reports

#### Requirement 3.2: HSM Key Storage [MANDATORY]

**Description**: Maintain HSM or equivalent secure key storage with FIPS 140-2 Level 2 or higher certification.

**Implementation Guidance**:

- Cloud HSM services acceptable (AWS CloudHSM, Azure Dedicated HSM, Google Cloud HSM)
- Implement strict access controls (multi-party authorization for sensitive operations)
- Log all key access and operations
- Conduct regular HSM vulnerability assessments

**Evidence Requirements**:

- HSM FIPS 140-2 certification (Level 2+)
- Access control policies and authorization matrices
- Key access audit logs
- Annual HSM security assessments

#### Requirement 3.3: Destruction Certificates [MANDATORY]

**Description**: Generate destruction certificates with cryptographic proof for each erasure request.

**Implementation Guidance**:
Certificates must include:

- Unique certificate identifier
- Key identifier(s) destroyed
- Destruction timestamp (RFC 3339 format)
- Cryptographic hash of destroyed key material
- Destruction method (zeroization, physical destruction)
- Responsible party signature

**Evidence Requirements**:

- Sample destruction certificates
- Certificate generation procedures
- Certificate verification mechanisms
- Certificate storage and retention policies

#### Requirement 3.4: Destruction Timeline [MANDATORY]

**Description**: Implement maximum 72-hour key destruction timeline upon verified erasure request.

**Implementation Guidance**:

- Automated key destruction workflows recommended
- Implement identity verification before key destruction (prevent malicious erasure)
- Establish emergency destruction procedures for data breach scenarios
- Track destruction timelines with compliance metrics

**Evidence Requirements**:

- Key destruction SLAs
- Automated workflow documentation
- Destruction timeline compliance metrics
- Emergency procedure documentation

#### Requirement 3.5: Key Segregation [MANDATORY]

**Description**: Maintain separate encryption keys per data subject or data category.

**Implementation Guidance**:

- Implement key-per-user or key-per-data-category architecture
- Document key segregation rationale and mapping
- Prevent cascading data loss from single key compromise
- Enable granular erasure capabilities

**Evidence Requirements**:

- Key architecture documentation
- Key segregation policies and rationale
- Key-to-data-subject mapping procedures
- Key inventory and management system documentation

#### Requirement 3.6: Third-Party Audit [MANDATORY]

**Description**: Conduct annual third-party audit of crypto-shredding implementation.

**Implementation Guidance**:
Audit must verify:

- Key management procedures adequacy
- Destruction procedures effectiveness
- Data inaccessibility post-key-destruction
- Compliance with CoC standards
- Security of key storage systems

**Evidence Requirements**:

- Annual audit reports from qualified auditors
- Auditor credentials and independence documentation
- Remediation evidence for identified issues
- Re-audit confirmations of remediation

#### Requirement 3.7: Backup Key Escrow [RECOMMENDED]

**Description**: Implement backup key escrow with multi-party access controls.

**Implementation Guidance**:
For high-value data where accidental key loss would be catastrophic:

- Consider split-key escrow (Shamir secret sharing)
- Require multiple parties for key recovery (e.g., 3-of-5 threshold)
- Document escrow governance and recovery procedures
- Test recovery procedures annually

**Evidence Requirements**:

- Escrow procedures and governance documentation
- Access control policies (multi-party authorization)
- Recovery testing logs
- Escrow provider agreements (if third-party)

---

## Section 4: On-Chain vs Off-Chain Data Handling

### 4.1 Overview

Clear segregation of on-chain and off-chain personal data is essential for GDPR compliance. On-chain data is immutable; off-chain data remains modifiable and deletable. This section establishes data handling standards.

### 4.2 On-Chain Data Classification

Personal data potentially stored on-chain:

- **Transaction hashes**: Unique identifiers for blockchain transactions
- **Wallet addresses**: Public keys or derived addresses (personal data when linkable)
- **Smart contract event logs**: Emitted data from contract execution
- **Token transfer records**: Movement of assets between addresses
- **Timestamps**: Block and transaction timestamps
- **Transaction amounts**: Values transferred (may reveal financial information)

### 4.3 Off-Chain Data Classification

Personal data typically stored off-chain:

- **KYC/AML documentation**: Identity documents, proof of address
- **Account profiles**: Names, emails, phone numbers, preferences
- **Behavioral analytics**: Usage patterns, risk scores, profiling data
- **Customer service records**: Support tickets, communications
- **Login credentials**: Passwords, authentication tokens
- **Payment information**: Credit cards, bank accounts (for fiat on-ramps)

### 4.4 Data Minimization Principle

**Golden Rule**: Keep personal data off-chain wherever technically possible.

On-chain personal data storage only justified when:

- Technically necessary for blockchain functionality
- No feasible off-chain alternative exists
- Privacy-enhancing technologies insufficiently mature for use case
- Data subject explicitly consented to on-chain storage with full understanding

### Binding Requirements

#### Requirement 4.1: Data Inventory [MANDATORY]

**Description**: Maintain complete data inventory distinguishing on-chain from off-chain storage.

**Implementation Guidance**:
Inventory must include for each data element:

- Data category and description
- Storage location (on-chain, off-chain, hybrid)
- Personal data yes/no determination with justification
- Retention period and deletion mechanism
- Legal basis for processing
- Recipients and transfers
- Security measures

**Evidence Requirements**:

- Comprehensive data inventory spreadsheet or database
- Data classification schema documentation
- Quarterly inventory reviews and updates
- Management sign-off on inventory accuracy

#### Requirement 4.2: Data Minimization by Default [MANDATORY]

**Description**: Implement data minimization by default - no personal data on-chain unless technically necessary.

**Implementation Guidance**:

- Conduct necessity assessment before any on-chain personal data storage
- Document technical alternatives considered
- Obtain privacy team approval for on-chain personal data
- Implement privacy-by-design review in development lifecycle
- Default to off-chain storage with on-chain hash commitments

**Evidence Requirements**:

- Necessity assessment templates and completed assessments
- Privacy-by-design review process documentation
- Approval records for on-chain personal data storage
- Development lifecycle integration documentation

#### Requirement 4.3: Privacy-Enhancing Technologies [RECOMMENDED]

**Description**: Use privacy-enhancing technologies for any necessary on-chain personal data.

**Implementation Guidance**:
Consider PETs such as:

- **Zero-knowledge proofs**: Prove statements without revealing underlying data
- **Homomorphic encryption**: Compute on encrypted data
- **Commitment schemes**: Hash-based commitments with off-chain revelation
- **Secure multi-party computation**: Distributed computation without data sharing
- **Confidential transactions**: Amount hiding in token transfers

**Evidence Requirements**:

- PET implementation documentation
- Technical specifications and security analysis
- Performance testing results
- Comparison analysis of PET alternatives

#### Requirement 4.4: Linkage Analysis [MANDATORY]

**Description**: Implement linkage analysis to identify when pseudonymous wallet addresses become personal data.

**Implementation Guidance**:
Regular assessment (minimum quarterly) of whether:

- Aggregated wallet data enables individual identification
- External data sources could be combined to re-identify data subjects
- Behavioral patterns reveal identity
- On-chain ENS names or similar identifiers create linkages
- Exchange deposits/withdrawals create KYC linkages

**Evidence Requirements**:

- Linkage analysis procedures and methodology
- Quarterly assessment results
- Re-identification risk scores
- Mitigation measures implemented for high-risk scenarios

#### Requirement 4.5: Retention Periods [MANDATORY]

**Description**: Establish data retention periods for all on-chain and off-chain data categories.

**Implementation Guidance**:
Define retention based on:

- Legal obligations (AML: 5 years, accounting: 7-10 years)
- Legitimate interests with balancing test
- Contractual necessity
- Data minimization principle
- Implement automated deletion workflows for off-chain data

**Evidence Requirements**:

- Comprehensive retention schedule
- Legal basis documentation for each retention period
- Automated deletion workflow documentation
- Deletion execution logs and compliance metrics

#### Requirement 4.6: Data Quality Controls [MANDATORY]

**Description**: Implement data quality controls for blockchain-linked personal data.

**Implementation Guidance**:
Ensure:

- Accuracy of off-chain data linked to immutable on-chain records
- Regular data accuracy verification procedures
- Data subject-initiated correction mechanisms
- Audit trails of data modifications
- Reconciliation between on-chain and off-chain data

**Evidence Requirements**:

- Data quality procedures and standards
- Accuracy verification logs
- Correction mechanism documentation
- Reconciliation reports and discrepancy resolution logs

---

## Section 5: Wallet Address as Personal Data

### 5.1 Overview

GDPR applies when wallet addresses can be linked to natural persons. This section establishes standards for determining when wallet addresses constitute personal data and handling requirements.

### 5.2 Personal Data Determination

Wallet addresses constitute personal data when:

1. **Directly linked**: Associated with KYC records, email addresses, or other identifiers
2. **Behaviorally linked**: Linked through usage patterns, transaction analysis, or profiling
3. **Named**: Connected via ENS (Ethereum Name Service) or similar naming systems
4. **Aggregated**: Combined with other information enables individual identification
5. **Clustered**: Address clustering analysis reveals common controller
6. **Exchange-linked**: Deposit/withdrawal addresses linked to exchange KYC

### 5.3 Pseudonymity vs. Anonymity

**Critical Distinction**: Wallet addresses are pseudonymous, not anonymous.

- **Pseudonymous**: Data not directly identifying but can be linked to natural person
- **Anonymous**: Data cannot be linked to identified or identifiable natural person

Most wallet addresses should be treated as pseudonymous (and thus personal data) unless:

- No KYC or identifying information ever collected
- No analytics or profiling performed
- Address used only once (no pattern analysis possible)
- Technical and organizational measures prevent re-identification

### Binding Requirements

#### Requirement 5.1: KYC Linkage Classification [MANDATORY]

**Description**: Classify all wallet addresses with KYC linkage as personal data by default.

**Implementation Guidance**:

- Maintain classification register mapping wallet addresses to personal data status
- Implement automated flagging when wallet address linked to KYC data
- Apply full GDPR protections to KYC-linked addresses
- Document classification decisions and reviews

**Evidence Requirements**:

- Classification register with wallet-to-PII mappings
- KYC linkage documentation procedures
- Processing records per ROPA
- Classification review logs (minimum annual)

#### Requirement 5.2: Purpose Limitation [MANDATORY]

**Description**: Implement purpose limitation for wallet address analytics and sharing.

**Implementation Guidance**:

- Document specific, explicit, legitimate purpose for each wallet address processing activity
- Prohibit further processing incompatible with original purpose
- Obtain fresh consent for new purposes
- Implement access controls preventing unauthorized analytics

**Evidence Requirements**:

- Purpose documentation for each processing activity
- Legal basis assessments per GDPR Article 6
- Data sharing agreements with purpose restrictions
- Access control policies limiting analytics to authorized purposes

#### Requirement 5.3: Profiling Disclosure [MANDATORY]

**Description**: Provide transparent disclosure of wallet address profiling activities.

**Implementation Guidance**:
Disclose in privacy notice:

- Wallet address collection practices
- Analytics performed (transaction analysis, risk scoring, behavior profiling)
- Profiling purposes and consequences
- Opt-out or objection mechanisms per Article 21
- Automated decision-making per Article 22

**Evidence Requirements**:

- Privacy notices with wallet profiling sections
- Profiling activity disclosures
- Opt-out mechanism documentation
- Analytics transparency reports

#### Requirement 5.4: Cross-Chain Risk Assessment [RECOMMENDED]

**Description**: Conduct cross-chain linkage risk assessments.

**Implementation Guidance**:
Assess re-identification risk from:

- Aggregating wallet activity across multiple blockchains
- Cross-chain bridge transactions revealing linkages
- Multi-chain wallet software usage patterns
- Shared custody across chains

**Evidence Requirements**:

- Cross-chain risk assessment methodology
- Assessment results and risk scores
- Mitigation strategies for high-risk scenarios
- Monitoring procedures for ongoing risk assessment

#### Requirement 5.5: Consent Mechanisms [MANDATORY]

**Description**: Implement consent mechanisms for wallet address collection and processing.

**Implementation Guidance**:

- Obtain informed, specific, unambiguous consent before linking wallet to identifiable data
- Provide clear information about implications of wallet-KYC linkage
- Enable granular consent (separate consent for different processing purposes)
- Implement easy withdrawal mechanisms

**Evidence Requirements**:

- Consent flow documentation and screenshots
- Consent language showing granularity
- Consent records with timestamps
- Withdrawal mechanism testing logs

#### Requirement 5.6: Anonymization Thresholds [MANDATORY]

**Description**: Establish wallet address anonymization thresholds.

**Implementation Guidance**:
Define criteria for when wallet addresses can be treated as anonymous data:

- Technical measures preventing re-identification (k-anonymity thresholds)
- Organizational measures (access restrictions, policies)
- Regular re-identification testing
- Documentation of anonymization decisions

**Evidence Requirements**:

- Anonymization policy and threshold definitions
- Classification criteria and decision trees
- Re-identification testing results
- Assessment logs showing threshold application

---

## Section 6: Smart Contract Privacy Controls

### 6.1 Overview

Smart contracts executing automated processing must incorporate privacy controls. This section establishes development, deployment, and operational standards.

### 6.2 Privacy by Design for Smart Contracts

Smart contract development must incorporate:

1. **Data Minimization**: Minimize personal data inputs to contract functions
2. **Access Controls**: Restrict sensitive function calls to authorized addresses
3. **Event Minimization**: Use events sparingly to avoid unnecessary data disclosure
4. **Upgradeability**: Consider upgrade patterns enabling privacy enhancements
5. **Emergency Controls**: Implement pause or circuit breaker mechanisms

### 6.3 Privacy Impact Assessment for Smart Contracts

All smart contracts processing personal data require DPIA addressing:

- Necessity and proportionality of data processing
- Data subject rights implementation mechanisms
- Risks to data subject rights and freedoms
- Measures to address risks
- Data retention and deletion capabilities

### Binding Requirements

#### Requirement 6.1: Smart Contract DPIA [MANDATORY]

**Description**: Conduct DPIA for all smart contracts processing personal data before deployment.

**Implementation Guidance**:
DPIA must assess:

- Whether smart contract processes personal data
- Necessity and proportionality of processing
- Data subject rights implementation (or justification for limitations)
- Risks to individual rights and freedoms
- Mitigation measures
- Alternatives considered
- Stakeholder consultation

**Evidence Requirements**:

- Completed smart contract DPIAs
- Risk assessment matrices
- DPO or privacy team approval records
- Deployment authorization conditioned on DPIA approval

#### Requirement 6.2: Third-Party Privacy Audit [MANDATORY]

**Description**: Obtain third-party privacy audit for smart contracts with high privacy risk.

**Implementation Guidance**:
Audits should cover:

- Data minimization in contract design
- Access controls for sensitive functions
- Event logging privacy implications
- Upgrade mechanisms for privacy fixes
- Comparison to privacy best practices
- Testing of privacy controls

**Evidence Requirements**:

- Third-party audit reports from qualified auditors
- Auditor credentials and independence documentation
- Remediation evidence for identified issues
- Re-audit confirmations of fixes

#### Requirement 6.3: Upgrade Mechanisms [RECOMMENDED]

**Description**: Implement upgrade mechanisms or migration paths for privacy remediation.

**Implementation Guidance**:
Consider:

- **Proxy patterns**: Upgradeable implementation contracts
- **Modular design**: Replaceable privacy-sensitive components
- **Migration paths**: Data migration to improved contracts
- **Governance**: Multi-sig or DAO approval for privacy-impacting upgrades

Trade-offs:

- Upgradeability adds centralization and complexity
- Immutability provides security and certainty
- Balance based on privacy risk and business requirements

**Evidence Requirements**:

- Architecture documentation explaining upgrade approach
- Upgrade procedures and governance
- Migration plans for contract updates
- Upgrade testing and rollback procedures

#### Requirement 6.4: Processing Documentation [MANDATORY]

**Description**: Document all personal data processing in smart contract specifications.

**Implementation Guidance**:
Specifications must include:

- Data types processed (inputs, storage, events)
- Storage locations (contract storage, events, external calls)
- Access patterns (who can read/write data)
- Retention mechanisms (or immutability disclosure)
- Privacy controls implemented
- Known privacy limitations

**Evidence Requirements**:

- Detailed contract specifications with privacy sections
- Data flow diagrams showing personal data movement
- ROPA entries for smart contract processing
- Code comments documenting privacy decisions

#### Requirement 6.5: Emergency Pause Mechanisms [MANDATORY]

**Description**: Implement emergency pause or kill-switch mechanisms for high-risk contracts.

**Implementation Guidance**:
For contracts processing personal data at scale:

- Implement pausable functionality for emergencies
- Establish clear pause authorization (multi-sig, time-locks)
- Define privacy incident scenarios justifying pause
- Document recovery and resume procedures
- Balance pause capability with decentralization goals

**Evidence Requirements**:

- Pause mechanism documentation and testing logs
- Governance procedures for pause authorization
- Emergency response plans including pause triggers
- Post-pause recovery and communication procedures

#### Requirement 6.6: Incident Response Procedures [MANDATORY]

**Description**: Establish incident response procedures for smart contract privacy breaches.

**Implementation Guidance**:
Define procedures for:

- **Detection**: Monitoring for privacy-relevant incidents
- **Assessment**: Evaluating severity and Article 33/34 applicability
- **Notification**: DPA notification within 72 hours if required
- **Communication**: Data subject notification where high risk
- **Remediation**: Contract upgrades, migration, compensation
- **Prevention**: Lessons learned and preventive measures

**Evidence Requirements**:

- Incident response plan with smart contract scenarios
- Breach notification templates (DPA and data subject)
- Incident response testing and tabletop exercises
- Post-incident reports and lessons learned

---

## Section 7: Cross-Border Data Transfers (MiCA Alignment)

### 7.1 Overview

Blockchain operations frequently involve cross-border data transfers. This section aligns GDPR transfer requirements with MiCA regulatory framework.

### 7.2 Transfer Mechanisms

GDPR permits international transfers under:

- **Adequacy decisions** (Article 45): EU Commission determination that third country ensures adequate protection
- **Appropriate safeguards** (Article 46): Including Standard Contractual Clauses (SCCs), Binding Corporate Rules (BCRs), Code of Conduct, Certification
- **Derogations** (Article 49): Specific situations including explicit consent, contract necessity, important public interest

### 7.3 MiCA Coordination

MiCA establishes framework for crypto-asset service providers (CASPs) including:

- Authorization and passporting across EU
- National Competent Authority (NCA) supervision
- Cross-border service provision

This Code coordinates GDPR transfers with MiCA service provision:

- DPA notification alignment with NCA notification
- Transfer safeguards compatible with MiCA operational requirements
- Supervisory cooperation between DPAs and NCAs

### Binding Requirements

#### Requirement 7.1: SCCs for Third Countries [MANDATORY]

**Description**: Implement SCCs or equivalent transfer mechanisms for all third-country data transfers.

**Implementation Guidance**:

- Use 2021 SCCs with appropriate modules:
  - Module One: Controller to controller
  - Module Two: Controller to processor
  - Module Three: Processor to processor
  - Module Four: Processor to controller
- Complete Annex I (parties, descriptions) and Annex II (technical/organizational measures)
- Obtain signatures from all parties
- Store SCCs with transfer inventory

**Evidence Requirements**:

- Signed SCCs for all third-country transfers
- Transfer mapping showing recipients and mechanisms
- Recipient due diligence documentation
- Annual SCC review and update procedures

#### Requirement 7.2: Transfer Impact Assessments [MANDATORY]

**Description**: Conduct Transfer Impact Assessments for all non-adequate jurisdiction transfers.

**Implementation Guidance**:
TIA must assess:

- Destination country legal framework (surveillance laws, government access)
- Practical experience (enforcement actions, data requests)
- Recipient's ability to comply with SCCs
- Need for supplementary measures
- Alternative transfer mechanisms
- Residual risks and acceptability

**Evidence Requirements**:

- Completed TIA reports for each non-adequate jurisdiction
- Supplementary measures documentation
- Legal analysis of destination country laws
- Risk acceptance sign-off by senior management

#### Requirement 7.3: Node Operator Transfers [MANDATORY]

**Description**: Document node operator locations and implement appropriate transfer safeguards.

**Implementation Guidance**:
For decentralized networks:

- Map node locations and data routing patterns
- Identify which nodes process personal data
- Implement transfer mechanisms covering all data routes
- Consider technical measures (encryption in transit/at rest)
- Document decentralization as supplementary measure where applicable

**Evidence Requirements**:

- Node location inventory with updates (quarterly minimum)
- Network architecture documentation
- Transfer safeguards for each node jurisdiction
- Technical measures specifications (encryption, access controls)

#### Requirement 7.4: MiCA Coordination [MANDATORY]

**Description**: Coordinate transfer governance with MiCA cross-border service requirements.

**Implementation Guidance**:
Ensure:

- GDPR transfers aligned with MiCA passporting notifications
- DPA notifications coordinated with NCA notifications
- Consistent data protection standards across EU operations
- Supervisory cooperation between DPAs and NCAs
- Transfer mechanisms compatible with MiCA operational requirements

**Evidence Requirements**:

- MiCA-GDPR coordination documentation
- NCA notification records
- Passporting documentation for cross-border services
- DPA-NCA communication logs where relevant

#### Requirement 7.5: Supplementary Measures [MANDATORY]

**Description**: Implement supplementary measures for high-risk third-country transfers.

**Implementation Guidance**:
Apply technical and organizational measures:

**Technical Measures**:

- Encryption in transit and at rest (AES-256 or equivalent)
- Pseudonymization or anonymization
- Split or multi-party processing
- Minimization of transferred data

**Organizational Measures**:

- Strict access controls and authorization
- Transparency and data subject notification
- Contractual commitments beyond SCCs
- Regular audits of recipient compliance

**Evidence Requirements**:

- Supplementary measures documentation per TIA
- Technical measures specifications and implementation evidence
- Organizational measures policies and training
- Effectiveness review logs (annual minimum)

#### Requirement 7.6: Transfer Monitoring [MANDATORY]

**Description**: Establish transfer monitoring and periodic review procedures.

**Implementation Guidance**:
Conduct:

- Annual review of all transfer mechanisms
- TIA updates based on legal/political developments
- Recipient compliance verification
- Assessment of supplementary measures effectiveness
- Reporting to DPO and senior management

**Evidence Requirements**:

- Transfer monitoring logs and procedures
- Annual review reports with findings
- TIA update logs tracking legal developments
- Management review and approval records

#### Requirement 7.7: Transfer Register [MANDATORY]

**Description**: Maintain register of international data transfers.

**Implementation Guidance**:
Register must document:

- Recipient name and location
- Data categories transferred
- Transfer purpose and legal basis
- Transfer mechanism (SCC module, adequacy, derogation)
- Safeguards and supplementary measures
- Transfer frequency and volume
- DPA notifications where required

**Evidence Requirements**:

- Comprehensive transfer register
- Transfer agreements (SCCs, BCRs, etc.)
- DPA notification correspondence
- Quarterly register reviews and updates

---

## Monitoring and Enforcement

### 8.1 Monitoring Body

Pursuant to GDPR Article 41, this Code requires monitoring body approval. The monitoring body will:

- Verify signatory compliance with Code requirements
- Conduct periodic audits (annual minimum for high-risk signatories)
- Investigate complaints against signatories
- Issue compliance certificates to compliant signatories
- Report non-compliance to CNIL and EDPB
- Maintain public register of signatories and compliance status

### 8.2 Signatory Compliance Obligations

All Code signatories must:

1. **Implement** all mandatory requirements within 12 months of signing
2. **Maintain** continuous compliance with all requirements
3. **Cooperate** with monitoring body audits and investigations
4. **Report** material compliance issues to monitoring body within 30 days
5. **Participate** in annual compliance self-assessment
6. **Pay** reasonable monitoring body fees
7. **Publicize** Code adherence in privacy notices

### 8.3 Enforcement Actions

The monitoring body may take enforcement actions including:

- **Advisory letter**: For minor, promptly corrected violations
- **Corrective action plan**: Requiring specific remediation within defined timeline
- **Probationary status**: Temporary compliance suspension with enhanced monitoring
- **Suspension**: Temporary removal from Code, publicized on register
- **Termination**: Permanent removal for serious or repeated violations
- **CNIL referral**: Reporting to CNIL for potential regulatory enforcement

### 8.4 Complaint Mechanisms

Data subjects may file complaints:

1. **To signatory**: Direct complaint to signatory's DPO or privacy contact
2. **To monitoring body**: If dissatisfied with signatory response (30 days)
3. **To CNIL**: Data subjects retain right to lodge complaint with supervisory authority

Monitoring body will investigate complaints and issue decisions within 90 days.

### 8.5 Transparency Requirements

Monitoring body must maintain publicly accessible:

- **Register of signatories**: Current compliance status
- **Audit summaries**: De-identified audit findings and trends
- **Annual report**: Code effectiveness, industry compliance levels, emerging issues
- **Complaints statistics**: Complaint volumes, types, and resolution outcomes

---

## Signatory Obligations

### 9.1 Adhesion Process

Organizations wishing to become Code signatories must:

1. **Self-assess** compliance against all mandatory requirements
2. **Submit** adhesion application to monitoring body including:
   - Completed self-assessment
   - Evidence package for key requirements
   - Designated Code compliance officer contact
   - Commitment to monitoring body oversight
3. **Undergo** initial compliance verification by monitoring body
4. **Execute** monitoring agreement
5. **Publicize** Code adherence in privacy notices

### 9.2 Ongoing Obligations

Signatories must:

- **Maintain compliance** with all mandatory requirements
- **Implement recommended** requirements where reasonably feasible
- **Participate** in annual self-assessment and monitoring body audits
- **Report material issues** within 30 days (breaches, compliance failures)
- **Update** privacy notices to reflect Code adherence
- **Cooperate** with investigations and provide evidence upon request
- **Pay** monitoring fees per published fee schedule
- **Contribute** to Code updates through consultation participation

### 9.3 Benefits of Adherence

Code signatories gain:

- **Regulatory clarity**: Pre-approved compliance framework
- **Certification badge**: Public display of privacy commitment
- **Reduced enforcement risk**: Proactive compliance demonstration
- **Industry voice**: Input on Code updates and standards development
- **Potential transfer mechanism**: Code adherence as Article 46(2)(e) safeguard (subject to CNIL/EDPB approval)
- **Competitive advantage**: Differentiation through privacy excellence

### 9.4 Withdrawal Process

Signatories may withdraw from Code:

- Provide 90-day written notice to monitoring body
- Remove Code adherence claims from privacy notices
- Monitoring body publishes withdrawal on public register
- No refund of monitoring fees for current period

---

## Revision Procedures

### 10.1 Code Maintenance

This Code requires periodic review and update to:

- Reflect technological developments
- Incorporate regulatory guidance and case law
- Address emerging privacy risks
- Improve clarity and implementability

### 10.2 Revision Process

Code revisions follow this process:

1. **Proposal**: Monitoring body, signatories, or CNIL may propose revisions
2. **Consultation**: Draft revisions circulated to signatories for comment (60-day minimum)
3. **Stakeholder input**: Public consultation period (30-day minimum)
4. **DPO review**: Revision reviewed by signatories' DPOs and privacy professionals
5. **CNIL submission**: Revised Code submitted to CNIL for approval
6. **EDPB consistency**: CNIL may submit to EDPB per Article 64 if relevant
7. **Approval**: CNIL approves or requests modifications
8. **Publication**: Approved revisions published and effective date announced
9. **Implementation**: Signatories must implement material changes within 12 months

### 10.3 Version Control

Code versions will be:

- Numbered (major.minor format, e.g., 1.0, 1.1, 2.0)
- Dated and published with change log
- Maintained in public repository
- Archived for historical reference

### 10.4 Emergency Updates

For urgent issues (critical privacy risks, new legal requirements), expedited revision process may be used:

- Abbreviated consultation period (15 days minimum)
- Accelerated CNIL review
- Shortened implementation timeline (3-6 months)

---

## Appendices

The following appendices provide detailed guidance, templates, and technical specifications for implementing this Code of Conduct. Each appendix is maintained as a separate document for easier updates and reference.

### Appendix A: Glossary

**Location**: `docs/coc-appendices/appendix-a-glossary.md`

Extended definitions of blockchain, cryptographic, and GDPR legal terms used throughout this Code.

### Appendix B: Compliance Self-Assessment Checklist

**Location**: `docs/coc-appendices/appendix-b-compliance-self-assessment-checklist.md`

Comprehensive 45-question checklist mapping to each mandatory requirement, enabling signatories to assess their compliance readiness.

### Appendix C: Evidence Package Requirements

**Location**: `docs/coc-appendices/appendix-c-evidence-package-requirements.md`

Detailed specifications for documentation and evidence required to demonstrate compliance with Code requirements.

### Appendix D: Sample Privacy Notice Language

**Location**: `docs/coc-appendices/appendix-d-sample-privacy-notice-language.md`

Template privacy notice sections specifically designed for blockchain operators, covering transparency obligations under Articles 13-14.

### Appendix E: DPIA Template for Smart Contracts

**Location**: `docs/coc-appendices/appendix-e-dpia-template-smart-contracts.md`

Structured template for conducting Data Protection Impact Assessments (DPIAs) for smart contract deployments as required by Article 35.

### Appendix F: Crypto-Shredding Technical Specifications

**Location**: `docs/coc-appendices/appendix-f-crypto-shredding-technical-spec.md`

Detailed technical specifications and reference implementations for crypto-shredding (encryption-based data deletion) to enable right to erasure on immutable blockchains.

### Appendix G: Transfer Impact Assessment Methodology

**Location**: `docs/coc-appendices/appendix-g-transfer-impact-assessment.md`

Step-by-step methodology for conducting Transfer Impact Assessments (TIAs) for international data transfers as required under Chapter V and post-Schrems II case law.

### Appendix H: Monitoring Body Selection Criteria

**Location**: `docs/coc-appendices/appendix-h-monitoring-body-criteria.md`

Comprehensive requirements and qualifications for selecting and accrediting a monitoring body pursuant to Article 41.

---

## Document Version Control

**Version**: 1.0
**Date**: January 2026
**Status**: Submitted to CNIL for Article 40 approval
**Next Review**: January 2027
**Contact**: coc@halogate.io

**Revision History**:

- v1.0 (January 2026): Initial submission to CNIL
- v0.9 (December 2025): Industry consultation draft (15 organizations)
- v0.5 (November 2025): Internal draft for DPO review

**Contributors**:

- Halogate Compliance Platform (primary author)
- European blockchain industry stakeholders (consultation)
- External EU privacy counsel (legal review)
- French translation services (official translation)

---

**END OF CODE OF CONDUCT**

_This document represents a living standard subject to periodic review and update. Signatories will be notified of approved revisions with reasonable implementation timelines._
