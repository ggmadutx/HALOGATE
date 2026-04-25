# Appendix G: Transfer Impact Assessment Methodology

**GDPR Article 40 Code of Conduct for Blockchain Industry**
**Version**: 1.0
**Date**: January 2026

---

## Purpose

This appendix provides a comprehensive methodology for conducting Transfer Impact Assessments (TIAs) as required by GDPR Chapter V (international transfers) and clarified in the CJEU "Schrems II" judgment (C-311/18) and EDPB Recommendations 01/2020.

**Why TIAs are Critical for Blockchain**:

- **Global Node Distribution**: Blockchain nodes may be located in any jurisdiction worldwide
- **Data Replication**: Personal data is replicated across nodes regardless of location
- **No Control Over Geography**: Controllers cannot restrict where data is processed
- **Third Country Transfers**: Data inevitably transfers to countries outside EEA/adequacy decisions
- **Public Data**: On-chain data may be accessible from any jurisdiction

**Regulatory Framework**:

- GDPR Article 44-50 (International Transfers)
- CJEU Judgment C-311/18 (Schrems II, July 2020)
- EDPB Recommendations 01/2020 on Supplementary Measures
- EDPB Recommendations 02/2020 on Derogations (Article 49)
- European Commission Adequacy Decisions
- EDPB Guidelines 05/2021 on Interaction Between Article 3 and Chapter V

---

## When to Conduct a TIA

### Mandatory TIA Triggers

A TIA **MUST** be conducted in the following circumstances:

#### 1. Non-Adequate Jurisdiction Transfers

- **Trigger**: Any transfer of personal data to countries without an EU adequacy decision
- **Blockchain Context**: When blockchain nodes are located in non-adequate countries
- **Frequency**: Before initial transfer, then annually or when circumstances change

**Current Adequate Jurisdictions** (as of January 2026):

- Andorra, Argentina, Canada (commercial organizations), Faroe Islands, Guernsey, Israel, Isle of Man, Japan, Jersey, New Zealand, Republic of Korea, Switzerland, United Kingdom, Uruguay
- United States: EU-U.S. Data Privacy Framework participants only

#### 2. Use of Standard Contractual Clauses (SCCs)

- **Trigger**: When relying on SCCs as transfer mechanism (Article 46(2)(c))
- **Requirement**: TIA must assess whether SCCs alone provide adequate protection
- **Outcome**: Determine if supplementary measures are required

#### 3. Binding Corporate Rules (BCRs)

- **Trigger**: Using BCRs for intra-group transfers to non-adequate jurisdictions
- **Requirement**: Assess destination country laws even with approved BCRs
- **Focus**: Verify BCRs can be effectively implemented given local laws

#### 4. Derogations Assessment (Article 49)

- **Trigger**: Considering use of Article 49 derogations for transfers
- **Requirement**: TIA to confirm no alternative transfer mechanism is suitable
- **Standard**: Must demonstrate transfer is necessary, occasional, and limited

#### 5. Triggered Reviews

Conduct a **new or updated TIA** when:

- **Legal Developments**: New surveillance laws, judicial decisions, or enforcement actions in destination country
- **Political Changes**: Regime change, emergency powers, or deteriorating rule of law
- **Technological Changes**: New blockchain protocol, node relocation, or architecture changes
- **Incident Response**: Government data access request, security breach, or compliance violation
- **Supervisory Authority Guidance**: New EDPB recommendations or DPA enforcement actions

### TIA Not Required

TIA is **NOT required** for:

- Transfers to adequate jurisdictions (unless adequacy decision is under review)
- Transfers that remain within EEA member states
- Purely anonymous data (fully anonymized, irreversibly, no re-identification risk)
- Processing subject to Article 3(2) exemption (outside scope of GDPR)

---

## TIA Methodology: Six-Step Process

### Step 1: Map Data Transfers

**Objective**: Identify and document all international transfers of personal data

#### 1.1 Identify Data Categories

Document what personal data is transferred:

- [ ] **Identity Data**: Names, addresses, identifiers
- [ ] **Contact Data**: Email, phone numbers
- [ ] **Financial Data**: Wallet addresses, transaction amounts, account balances
- [ ] **Technical Data**: IP addresses, device identifiers, session data
- [ ] **Usage Data**: Transaction history, interaction patterns
- [ ] **Derived Data**: Profiles, analytics, inferences
- [ ] **Special Category Data**: Article 9 data (requires heightened protection)
- [ ] **Criminal Conviction Data**: Article 10 data

**Data Volume Assessment**:

- Number of data subjects affected: ******\_******
- Volume of data transferred: ******\_******
- Transfer frequency: □ Continuous □ Regular □ Occasional
- Data retention period in destination: ******\_******

#### 1.2 Identify Transfer Mechanisms

Document how data is transferred:

- [ ] **On-Chain Storage**: Data written to blockchain (public or permissioned)
- [ ] **Off-Chain Storage**: Data stored by nodes in local databases
- [ ] **State Channel/Sidechain**: Data processed in Layer 2 solutions
- [ ] **Smart Contract Execution**: Data processed during contract execution
- [ ] **API Calls**: Data transmitted to/from external services
- [ ] **Backup/Archival**: Data replicated for redundancy

#### 1.3 Identify Destination Countries

Map where data is transferred:

**Blockchain Node Locations**:
| Node Provider | Jurisdiction | Adequate? | Node Count | Data Types |
|---------------|--------------|-----------|------------|------------|
| [Provider 1] | [Country] | Y/N | [#] | [Types] |
| [Provider 2] | [Country] | Y/N | [#] | [Types] |

**Service Provider Locations**:
| Service Provider | Service Type | Jurisdiction | Adequate? | Transfer Mechanism |
|------------------|--------------|--------------|-----------|-------------------|
| [Provider] | [Type] | [Country] | Y/N | [SCC/BCR/Other] |

**Dynamic Node Analysis**:

- Can node locations change? □ Yes □ No
- Geographic restrictions in place? □ Yes □ No
- Node location monitoring capability? □ Yes □ No

#### 1.4 Identify Legal Transfer Basis

For each non-adequate jurisdiction, document:

- [ ] **Standard Contractual Clauses** (EU Commission SCCs 2021/914)
- [ ] **Binding Corporate Rules** (approved by lead SA)
- [ ] **Article 49 Derogation**: Specify which: ******\_\_\_******
- [ ] **Other Article 46 Mechanism**: Specify: ******\_\_\_******

---

### Step 2: Assess Destination Country Legal Framework

**Objective**: Evaluate whether destination country laws undermine GDPR protections

#### 2.1 Sources of Law Analysis

For each non-adequate jurisdiction, research and document:

**Constitutional Framework**:

- [ ] Constitutional right to privacy or data protection?
- [ ] Separation of powers and independent judiciary?
- [ ] Effective remedies for rights violations?

**Data Protection Laws**:

- [ ] General data protection law in force?
- [ ] Independent data protection authority?
- [ ] Enforcement mechanisms and penalties?
- [ ] Data subject rights recognition?

**Surveillance and Access Laws**:

- [ ] Government surveillance programs?
- [ ] Bulk data collection authorities?
- [ ] Targeted surveillance with judicial oversight?
- [ ] Mandatory data retention requirements?
- [ ] Encryption backdoor requirements?

**National Security Laws**:

- [ ] Broad national security exceptions?
- [ ] Emergency powers that override data protection?
- [ ] Intelligence agency access powers?

**Sector-Specific Laws**:

- [ ] Financial sector data access requirements?
- [ ] Telecommunications interception laws?
- [ ] Tax authority access powers?
- [ ] Law enforcement access provisions?

#### 2.2 Legal Analysis Framework

Apply **GDPR Article 45 Adequacy Criteria** as benchmarks:

- Rule of law, human rights respect, relevant legislation
- Independent supervisory authority
- International commitments (CoE Convention 108, etc.)

Apply **EDPB Essential Guarantees** for surveillance:

- Processing must be based on clear, precise, accessible rules
- Necessity and proportionality required
- Independent oversight mechanism must exist
- Effective remedies must be available to individuals

#### 2.3 Problematic Legal Provisions

Identify and document concerning laws (examples):

**Broad Access Powers**:

```
Example: [Country] Intelligence Act Section XX permits access to
data of non-nationals without judicial warrant or proportionality
assessment, solely on national security grounds.

Impact: This provision would allow government access to personal
data on blockchain without GDPR-equivalent safeguards.
```

**Mandatory Disclosure**:

```
Example: [Country] Data Localization Law requires all service
providers to grant government access to data upon request without
judicial review.

Impact: Node operators or validators could be compelled to
disclose personal data without data subject notification or
recourse mechanisms.
```

**Lack of Effective Remedies**:

```
Example: [Country] has no independent judicial review of
surveillance authorizations; only executive branch oversight.

Impact: Data subjects have no effective remedy if their data is
accessed unlawfully, violating GDPR Article 79 rights.
```

#### 2.4 Risk Rating for Destination Country

Apply **risk rating** based on legal framework assessment:

**Low Risk** (Green):

- Strong data protection laws with independent enforcement
- Surveillance limited to targeted, proportionate measures with judicial oversight
- Effective remedies available
- No concerning government access powers

**Medium Risk** (Yellow):

- Some data protection framework but gaps exist
- Surveillance laws exist but with some safeguards
- Limited or unclear remedies
- Government access possible but with constraints

**High Risk** (Red):

- Weak or no data protection framework
- Broad surveillance or national security powers
- No independent oversight or effective remedies
- Government can access data without GDPR-equivalent protections

**Jurisdictions of Concern** (as of January 2026, subject to change):

- China (PRC): Broad government access powers under Intelligence Law
- Russia: Data localization with government access requirements
- United States (non-DPF): FISA 702, EO 12333 concerns (except DPF participants)
- Any jurisdiction under authoritarian regime without rule of law

---

### Step 3: Assess Practical Experience

**Objective**: Evaluate actual enforcement and government practices

#### 3.1 Enforcement Actions Research

Research and document:

**Data Protection Authority Actions**:

- Have DPAs in destination country issued fines or enforcement actions?
- What were the violations and penalties?
- Are DPAs independent and effective?

**Government Data Requests**:

- Public statistics on government data access requests?
- Transparency reports from tech companies operating there?
- Reported incidents of government overreach?

**Judicial Precedents**:

- Court decisions on privacy/data protection?
- Judicial review of surveillance authorizations?
- Remedies granted to individuals?

#### 3.2 Practical Risk Assessment

Document practical risks based on evidence:

**Likelihood Assessment**:

- **Very Unlikely**: No reported incidents, strong legal protections
- **Unlikely**: Few incidents, generally strong protections with isolated concerns
- **Possible**: Some incidents, mixed record of protection
- **Likely**: Multiple incidents, weak protections in practice
- **Very Likely**: Widespread incidents, systematic violations

**Impact Assessment**:

- **Minimal**: Limited data types, no sensitive data, low volume
- **Minor**: Some sensitive data but limited harm potential
- **Moderate**: Significant data or potential for moderate harm
- **Major**: Highly sensitive data or significant harm potential
- **Severe**: Special category data or potential for severe harm

**Overall Practical Risk Rating**:

| Destination | Likelihood | Impact   | Overall Risk | Justification |
| ----------- | ---------- | -------- | ------------ | ------------- |
| [Country]   | [Rating]   | [Rating] | [H/M/L]      | [Evidence]    |

---

### Step 4: Identify Supplementary Measures

**Objective**: Determine what additional measures are needed to ensure adequate protection

#### 4.1 Supplementary Measures Categories

If destination country has Medium or High risk rating, identify required supplementary measures:

#### Technical Measures

**Encryption**:

- [ ] **End-to-End Encryption**: Encrypt data before transfer, maintain encryption in destination
  - **Applicability**: On-chain personal data, off-chain storage
  - **Implementation**: [Specify encryption algorithm, key management]
  - **Effectiveness**: Prevents unauthorized access by government or third parties

- [ ] **Crypto-Shredding**: Use encryption with deletable keys for right to erasure
  - **Applicability**: Personal data requiring deletion capability
  - **Implementation**: See Appendix F (Crypto-Shredding Spec)
  - **Effectiveness**: Enables data deletion in immutable environment

- [ ] **Pseudonymization**: Replace identifying fields with pseudonyms
  - **Applicability**: Transaction data, user profiles
  - **Implementation**: One-way hashing, tokenization
  - **Effectiveness**: Reduces identification risk but not absolute protection

- [ ] **Zero-Knowledge Proofs**: Prove facts without revealing underlying data
  - **Applicability**: Identity verification, credential validation
  - **Implementation**: zk-SNARKs, zk-STARKs protocols
  - **Effectiveness**: Minimizes data exposure but complex implementation

- [ ] **Multi-Party Computation**: Distribute computation across parties
  - **Applicability**: Sensitive calculations without data sharing
  - **Implementation**: MPC protocols, secure enclaves
  - **Effectiveness**: No single party can access complete data

- [ ] **Homomorphic Encryption**: Compute on encrypted data
  - **Applicability**: Data analysis without decryption
  - **Implementation**: Partial or fully homomorphic schemes
  - **Effectiveness**: Enables processing without exposure but performance intensive

**Data Minimization**:

- [ ] **On-Chain Minimization**: Only store essential data on-chain
  - **Implementation**: Hashes only, not full personal data
  - **Effectiveness**: Reduces exposure surface

- [ ] **Aggregation**: Only transfer aggregated, non-identifiable statistics
  - **Implementation**: K-anonymity, l-diversity techniques
  - **Effectiveness**: Prevents individual identification

**Access Controls**:

- [ ] **Geographic Restrictions**: Block access from high-risk jurisdictions
  - **Implementation**: IP geofencing, jurisdiction-aware access control
  - **Effectiveness**: Limits but doesn't eliminate transfer (VPNs exist)

- [ ] **Authentication and Authorization**: Strong identity verification
  - **Implementation**: MFA, role-based access control
  - **Effectiveness**: Prevents unauthorized access but not government compulsion

#### Organizational Measures

**Contractual Protections**:

- [ ] **Data Protection Agreement**: Augmented SCCs with specific obligations
  - **Content**: Government access notification, data minimization, transparency
  - **Effectiveness**: Provides legal recourse but cannot override local law

- [ ] **Transparency Obligations**: Require disclosure of government requests
  - **Content**: Mandatory notification to controller unless legally prohibited
  - **Effectiveness**: Enables assessment of actual risk but may be restricted

**Operational Measures**:

- [ ] **Data Segregation**: Separate high-risk destination data from other data
  - **Implementation**: Dedicated infrastructure, separate processing
  - **Effectiveness**: Limits exposure if access occurs

- [ ] **Audit Rights**: Regular audits of recipient compliance
  - **Implementation**: Third-party audits, SOC 2, ISO 27001 certification
  - **Effectiveness**: Verifies controls but doesn't prevent government access

- [ ] **Incident Response**: Procedures for government data requests
  - **Implementation**: Legal review, challenge requests, notify data subjects
  - **Effectiveness**: Provides procedural safeguards

**Legal Measures**:

- [ ] **Legal Challenges**: Commit to challenging overly broad requests
  - **Implementation**: Engage local counsel, exhaust legal remedies
  - **Effectiveness**: May narrow scope but cannot prevent all access

- [ ] **Data Localization**: Avoid specific high-risk jurisdictions entirely
  - **Implementation**: Node selection criteria, geographic restrictions
  - **Effectiveness**: Eliminates risk for specific countries but may be impractical

#### 4.2 Supplementary Measures Effectiveness Assessment

For each supplementary measure, assess:

**Effectiveness Rating**:

- **High**: Measure renders data unintelligible/inaccessible even with government access
  - Example: Strong E2E encryption with keys held only in EEA

- **Medium**: Measure significantly reduces risk but not absolute protection
  - Example: Pseudonymization with key management controls

- **Low**: Measure provides minimal protection against determined government access
  - Example: Contractual obligations alone

**Implementation Feasibility**:

- **Easy**: Readily implementable with existing technology
- **Moderate**: Requires development effort but achievable
- **Difficult**: Significant technical challenges or performance impact
- **Impractical**: Not technically feasible or destroys business model

**Combined Assessment**:

| Measure   | Effectiveness | Feasibility | Priority | Implementation Timeline |
| --------- | ------------- | ----------- | -------- | ----------------------- |
| [Measure] | [H/M/L]       | [Rating]    | [H/M/L]  | [Date]                  |

---

### Step 5: Document TIA Conclusion

**Objective**: Reach a reasoned conclusion on transfer legality

#### 5.1 TIA Conclusion Framework

Based on Steps 1-4, reach ONE of the following conclusions:

#### Conclusion A: Transfer Permitted Without Supplementary Measures

**Criteria**:

- Destination country has Low Risk rating
- Legal framework provides GDPR-equivalent protections
- No concerning government access powers
- SCCs or other Article 46 mechanism provides adequate protection

**Action**: Proceed with transfer using selected Article 46 mechanism

#### Conclusion B: Transfer Permitted With Supplementary Measures

**Criteria**:

- Destination country has Medium or High Risk rating
- Supplementary measures identified that provide adequate protection
- Effectiveness rating of supplementary measures is High
- Feasibility of implementation is confirmed

**Action**: Implement all identified supplementary measures BEFORE initiating transfer

**Documentation Required**:

- Detailed specification of each supplementary measure
- Implementation timeline and responsible parties
- Testing and validation procedures
- Monitoring and review procedures

#### Conclusion C: Transfer Not Permitted

**Criteria**:

- Destination country has High Risk rating
- No supplementary measures available that provide adequate protection
- Effectiveness of available measures is Low or Medium
- Implementation of effective measures is Impractical

**Action**: DO NOT proceed with transfer; explore alternatives:

- Use Article 49 derogation if criteria met (rare, limited circumstances)
- Exclude nodes/providers in that jurisdiction
- Redesign architecture to avoid transfer
- Use full anonymization (if feasible)

#### 5.2 TIA Conclusion Template

```
TRANSFER IMPACT ASSESSMENT CONCLUSION

TIA Reference: TIA-[YYYY]-[###]
Date: [Date]
Prepared by: [Name, Role]
Reviewed by: DPO [Name]

DESTINATION COUNTRY: [Country Name]

TRANSFER SUMMARY:
- Data Categories: [List]
- Transfer Mechanism: [SCC/BCR/Other]
- Number of Data Subjects: [#]
- Transfer Volume: [Description]

RISK ASSESSMENT:
- Legal Framework Risk: [High/Medium/Low] - [Justification]
- Practical Experience Risk: [High/Medium/Low] - [Evidence]
- Overall Risk Rating: [High/Medium/Low]

SUPPLEMENTARY MEASURES:
[If Conclusion B]
The following supplementary measures will be implemented:
1. [Measure 1] - Effectiveness: [High/Med/Low] - Implementation: [Date]
2. [Measure 2] - Effectiveness: [High/Med/Low] - Implementation: [Date]
[etc.]

CONCLUSION: [Select A, B, or C]

□ CONCLUSION A: Transfer permitted without supplementary measures
   Justification: [Explanation]

□ CONCLUSION B: Transfer permitted with supplementary measures
   Justification: [Explanation]
   Required measures: [List]
   Implementation deadline: [Date]

□ CONCLUSION C: Transfer not permitted
   Justification: [Explanation]
   Alternative approach: [Description]

APPROVAL:
DPO Signature: __________________ Date: __________
Legal Counsel: __________________ Date: __________
Executive Sponsor: ______________ Date: __________

NEXT REVIEW DATE: [Date - max 12 months from approval]
```

---

### Step 6: Monitor and Review

**Objective**: Ensure ongoing adequacy of protections

#### 6.1 Ongoing Monitoring

Establish monitoring procedures:

**Legal Developments Monitoring**:

- [ ] Subscribe to EDPB news and guidance updates
- [ ] Monitor supervisory authority enforcement actions
- [ ] Track destination country legal changes
- [ ] Review transparency reports from major tech companies
- [ ] Monitor civil society reports (EPIC, Privacy International, etc.)

**Frequency**: Monthly review of sources

**Technical Measures Monitoring**:

- [ ] Verify encryption remains effective (key management audit)
- [ ] Test access controls and geographic restrictions
- [ ] Review security audit reports
- [ ] Monitor for security vulnerabilities in supplementary measures

**Frequency**: Quarterly technical review

**Incident Monitoring**:

- [ ] Track government data access requests (if any)
- [ ] Log security incidents involving transferred data
- [ ] Document supervisory authority inquiries
- [ ] Record data subject complaints

**Frequency**: Real-time logging, monthly review

#### 6.2 Triggered Review Events

Conduct **immediate TIA review** upon:

- New surveillance law enacted in destination country
- Adequacy decision suspended or withdrawn
- Supervisory authority enforcement action related to transfers
- Government data access request received
- Security breach involving transferred data
- Material change to blockchain architecture or node locations

#### 6.3 Annual Review

Conduct **comprehensive TIA review** annually:

**Annual Review Checklist**:

- [ ] Review and update destination country legal framework analysis
- [ ] Assess new practical experience evidence
- [ ] Verify supplementary measures remain effective
- [ ] Re-assess risk ratings
- [ ] Update TIA conclusion if circumstances changed
- [ ] Document review findings and maintain audit trail

**Annual Review Report Template**:

```
ANNUAL TIA REVIEW REPORT

TIA Reference: TIA-[YYYY]-[###]
Review Date: [Date]
Reviewer: [Name, Role]

CHANGES SINCE LAST REVIEW:
- Legal Developments: [Summary]
- Practical Experience: [Summary]
- Technical Changes: [Summary]
- Organizational Changes: [Summary]

UPDATED RISK ASSESSMENT:
- Previous Risk Rating: [H/M/L]
- Current Risk Rating: [H/M/L]
- Justification for Change/Confirmation: [Explanation]

SUPPLEMENTARY MEASURES ASSESSMENT:
- All measures remain effective? □ Yes □ No
- New measures required? □ Yes □ No
- Measures to be discontinued? □ Yes □ No

UPDATED CONCLUSION:
□ No changes - TIA conclusion remains valid
□ Minor updates - TIA conclusion amended (still permitted)
□ Major changes - New TIA required
□ Transfer must be suspended - Conclusion now C (not permitted)

ACTIONS REQUIRED:
1. [Action item with owner and deadline]
2. [etc.]

NEXT REVIEW DATE: [Date]

DPO Approval: __________________ Date: __________
```

---

## TIA Documentation Requirements

### Mandatory Documentation

All TIAs must include the following documentation:

1. **TIA Report**: Completed Step 1-6 assessment (minimum 10 pages for standard transfer)
2. **Legal Research Memo**: Analysis of destination country laws (external counsel recommended)
3. **Supplementary Measures Specification**: Technical and organizational measures detail
4. **Transfer Mechanism Copy**: SCCs, BCR approval, or other Article 46 documentation
5. **Approval Records**: DPO sign-off, legal review, executive approval
6. **Monitoring Logs**: Ongoing monitoring evidence and review reports

### Documentation Retention

- **Active Transfers**: Maintain current TIA and all supporting documentation
- **Terminated Transfers**: Retain TIA for [7 years] after transfer ends
- **Audit Trail**: Document all reviews, updates, and decisions

### Documentation Location

Store TIA documentation in:

- [ ] Secure document management system (access-controlled)
- [ ] Available for supervisory authority inspection
- [ ] Accessible to DPO and legal counsel
- [ ] Backed up and version-controlled

---

## Blockchain-Specific TIA Considerations

### Global Node Distribution Challenge

**Problem**: Blockchain nodes can be located anywhere, and controllers often cannot control or even know node locations.

**TIA Approach**:

1. **Known Node Locations**: Conduct TIA for all jurisdictions where nodes are confirmed
2. **Unknown Node Locations**: Assume worst-case scenario (nodes in high-risk jurisdictions)
3. **Supplementary Measures**: Implement measures that work regardless of node location (encryption, pseudonymization)
4. **Monitoring**: Continuously monitor node locations if possible; update TIA when changes detected

### Public Blockchain Challenge

**Problem**: Public blockchain data is accessible globally, effectively transferring to all countries.

**TIA Approach**:

1. **Accept Global Transfer**: Acknowledge data transfers worldwide
2. **Strong Supplementary Measures**: Implement encryption, pseudonymization, or anonymization BEFORE on-chain storage
3. **Data Minimization**: Never store identifiable personal data on public blockchains
4. **Document Approach**: Clearly document that global transfer necessitates strong technical measures

### Private/Permissioned Blockchain

**Problem**: Even permissioned blockchains may have nodes in multiple jurisdictions.

**TIA Approach**:

1. **Node Location Control**: Establish contractual requirements for node locations
2. **Geographic Restrictions**: Limit permissioned nodes to adequate jurisdictions (if feasible)
3. **Onboarding Process**: Conduct TIA before permitting new nodes in non-adequate jurisdictions
4. **Regular Audits**: Verify node locations comply with TIA conclusions

### Smart Contract Processing

**Problem**: Smart contract execution distributes computation across nodes in various jurisdictions.

**TIA Approach**:

1. **Identify Processing Locations**: Map where smart contract execution occurs
2. **Data Minimization**: Minimize personal data inputs to smart contracts
3. **Technical Measures**: Use ZKPs or MPC for sensitive computations
4. **Assess Each Contract**: Conduct TIA for each smart contract that processes personal data

---

## Practical Examples

### Example 1: Public Ethereum Deployment (High Risk)

**Scenario**: Deploying loyalty program smart contract on public Ethereum storing user IDs and point balances.

**TIA Conclusion**:

- **Risk**: HIGH - Global node distribution, many in non-adequate jurisdictions
- **Supplementary Measures Required**:
  1. Pseudonymization: Hash user IDs before on-chain storage
  2. Encryption: Encrypt point balances with deletable keys (crypto-shredding)
  3. Off-Chain Personal Data: Store identifiable data off-chain in EEA only
  4. Access Controls: Restrict decryption key access to EEA personnel
- **Result**: CONCLUSION B - Transfer permitted with mandatory supplementary measures

### Example 2: Permissioned Blockchain with Controlled Nodes (Medium Risk)

**Scenario**: Supply chain blockchain with nodes in Germany, UK, Switzerland, and Singapore.

**TIA Conclusion**:

- **Risk**: MEDIUM - Singapore is adequate, but need to verify
- **Analysis**:
  - Germany, UK, Switzerland: Adequate jurisdictions - LOW risk
  - Singapore: Adequate decision in place - LOW risk
- **Supplementary Measures**: Standard SCCs with minor enhancements (transparency obligations)
- **Result**: CONCLUSION B - Transfer permitted with light supplementary measures

### Example 3: Node in China (Very High Risk)

**Scenario**: Considering adding validator node in China to decentralization.

**TIA Conclusion**:

- **Risk**: VERY HIGH - China Intelligence Law, broad government access, no effective remedies
- **Analysis**:
  - China law requires cooperation with intelligence services
  - No judicial oversight or proportionality guarantees
  - Node operator could be compelled to provide access
- **Supplementary Measures Assessment**:
  - Strong encryption: HIGH effectiveness but Chinese node would still store encrypted data
  - Pseudonymization: MEDIUM effectiveness but not sufficient alone
  - Geographic exclusion: HIGH effectiveness - simply don't use Chinese nodes
- **Result**: CONCLUSION C - Transfer not permitted; exclude Chinese nodes from network

---

## Resources and References

### EDPB Guidance

- EDPB Recommendations 01/2020 on Supplementary Measures
- EDPB Recommendations 02/2020 on European Essential Guarantees
- EDPB Guidelines 05/2021 on Article 3 and Chapter V Interaction
- EDPB FAQ on Schrems II Judgment

### Court Judgments

- CJEU C-311/18 (Schrems II, July 2020)
- CJEU C-362/14 (Schrems I, October 2015)

### European Commission

- Adequacy Decisions: https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en
- Standard Contractual Clauses (2021): Commission Implementing Decision 2021/914

### Supervisory Authority Guidance

- CNIL guidance on international transfers
- ICO guidance on international transfers and Schrems II
- EDPS guidance on EU institutions' transfers

### Research Resources

- Privacy International country surveillance reports
- Electronic Privacy Information Center (EPIC) resources
- Access Now reports on government surveillance

---

## Document Control

**Version**: 1.0
**Date**: January 2026
**Status**: Active
**Next Review**: January 2027
**Owner**: Data Protection Officer
**Approved by**: Legal Counsel, Executive Leadership

---

**END OF APPENDIX G**
