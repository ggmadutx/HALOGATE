// OCC Banking & Traditional Financial Institution Regulatory Frameworks
// For banks entering digital assets - bridging traditional banking supervision with blockchain compliance
// Frameworks: NIST 800-57, OCC Interpretive Letters, 12 CFR Part 9, OCC Custody Handbook,
// OCC Heightened Standards, Consumer Compliance (UDAAP/Reg E/Reg P/E-SIGN), OCC Safety & Soundness DA

import type { ComplianceControl } from "./types";

// ============================================
// NIST 800-57 KEY MANAGEMENT LIFECYCLE
// Cryptographic Key Management Best Practices - 20 Controls
// ============================================

export const NIST_800_57_CONTROLS: ComplianceControl[] = [
  {
    id: "nist800-57-001",
    name: "Key Generation Policy",
    description:
      "Establish comprehensive key generation policies ensuring cryptographic keys are generated using approved methods, appropriate key lengths, and within secure environments per NIST SP 800-57 Part 1 Rev. 5 Section 8.1",
    category: "technical",
    priority: "critical",
    framework: "NIST 800-57",
    domain: "Key Generation",
    implementationGuidance:
      "1. Define approved key generation algorithms (AES-256, RSA-3072+, ECC P-256+) per NIST SP 800-57 Table 2. 2. Establish minimum key length requirements for each algorithm family. 3. Require key generation within FIPS 140-2/3 validated cryptographic modules. 4. Implement key generation ceremonies with multi-party authorization. 5. Document key generation procedures including environmental controls. 6. Maintain key generation logs with timestamps, personnel, and algorithm parameters.",
    testingProcedure:
      "Review key generation policy documentation and verify alignment with NIST SP 800-57 recommendations. Test key generation procedures by observing a key generation ceremony and verifying FIPS module validation certificates.",
    evidenceRequired: [
      "Key generation policy document",
      "FIPS 140-2/3 module validation certificates",
      "Key generation ceremony logs",
      "Algorithm selection justification",
      "Key length compliance matrix",
    ],
  },
  {
    id: "nist800-57-002",
    name: "Random Number Generation",
    description:
      "Ensure all cryptographic key material is generated using NIST-approved random or pseudorandom number generators (DRBGs) compliant with SP 800-90A Rev. 1",
    category: "technical",
    priority: "critical",
    framework: "NIST 800-57",
    domain: "Key Generation",
    implementationGuidance:
      "1. Deploy NIST SP 800-90A compliant DRBGs (CTR_DRBG, Hash_DRBG, HMAC_DRBG). 2. Ensure adequate entropy sources per SP 800-90B for seeding. 3. Implement health testing of entropy sources including startup and continuous tests. 4. Prohibit use of Dual_EC_DRBG or non-approved generators. 5. Configure prediction resistance and reseeding intervals. 6. Document entropy source assessment and DRBG instantiation parameters.",
    testingProcedure:
      "Verify DRBG implementation against SP 800-90A algorithm specifications. Test entropy source health monitoring and validate reseeding configuration meets minimum thresholds.",
    evidenceRequired: [
      "DRBG algorithm validation certificate (CAVP)",
      "Entropy source assessment report",
      "Health test configuration records",
      "Reseeding interval documentation",
      "FIPS module operational environment documentation",
    ],
  },
  {
    id: "nist800-57-003",
    name: "Key Storage in Hardware Security Modules",
    description:
      "Store all high-value cryptographic keys within FIPS 140-2 Level 3 or higher Hardware Security Modules (HSMs) with appropriate physical and logical access controls per NIST SP 800-57 Part 1 Section 8.2",
    category: "technical",
    priority: "critical",
    framework: "NIST 800-57",
    domain: "Key Storage",
    implementationGuidance:
      "1. Deploy FIPS 140-2 Level 3 (minimum) HSMs for root and issuing CA keys. 2. Implement dual-control access requiring M-of-N key custodians for HSM administration. 3. Configure HSM tamper response mechanisms and audit logging. 4. Establish HSM backup and recovery procedures using secure key export. 5. Maintain HSM firmware update and patch management procedures. 6. Document physical placement, environmental controls, and access restrictions for HSM hardware.",
    testingProcedure:
      "Inspect HSM deployment against FIPS validation certificates and verify physical security controls. Test M-of-N access procedures and review HSM audit logs for unauthorized access attempts.",
    evidenceRequired: [
      "HSM FIPS 140-2/3 validation certificates",
      "HSM access control configuration",
      "M-of-N custodian assignment records",
      "HSM audit log samples",
      "Physical security assessment for HSM locations",
    ],
  },
  {
    id: "nist800-57-004",
    name: "Key Distribution Protocols",
    description:
      "Implement secure key distribution mechanisms ensuring confidentiality, integrity, and authentication of cryptographic keys during transport per NIST SP 800-57 Part 1 Section 8.3",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Key Distribution",
    implementationGuidance:
      "1. Use key encryption keys (KEKs) to protect symmetric keys during distribution. 2. Implement TLS 1.3 or higher for key transport over networks. 3. Deploy key agreement protocols (ECDH, DH) per SP 800-56A/B for session key establishment. 4. Require out-of-band verification for initial key establishment. 5. Implement key confirmation mechanisms to verify successful receipt. 6. Maintain key distribution audit trails with sender, recipient, and transport method.",
    testingProcedure:
      "Review key distribution procedures and verify cryptographic protocol configurations. Test key transport mechanisms for confidentiality and integrity protection during simulated distribution events.",
    evidenceRequired: [
      "Key distribution procedures document",
      "TLS configuration records",
      "Key agreement protocol specifications",
      "Key confirmation procedure evidence",
      "Distribution audit trail samples",
    ],
  },
  {
    id: "nist800-57-005",
    name: "Key Usage Restrictions",
    description:
      "Enforce single-purpose key usage restrictions ensuring each cryptographic key is used for only one purpose (encryption, signing, key wrapping) per NIST SP 800-57 Part 1 Section 5.2",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Key Usage",
    implementationGuidance:
      "1. Define permitted key usage types per algorithm and key type in key management policy. 2. Configure key usage attributes/extensions in certificates and key metadata. 3. Implement technical controls preventing multi-purpose key usage. 4. Establish key type taxonomy: encryption, authentication, signing, key wrapping, key agreement. 5. Monitor for policy violations through automated key usage auditing. 6. Document business justification for any approved exceptions to single-purpose usage.",
    testingProcedure:
      "Review key usage policies and verify technical enforcement through certificate extension analysis. Test that systems reject operations inconsistent with assigned key usage attributes.",
    evidenceRequired: [
      "Key usage restriction policy",
      "Certificate key usage extension configurations",
      "Key type taxonomy documentation",
      "Automated key usage monitoring reports",
      "Exception approval records",
    ],
  },
  {
    id: "nist800-57-006",
    name: "Cryptoperiod Enforcement",
    description:
      "Define and enforce maximum cryptoperiods for all cryptographic keys based on key type, algorithm, and usage per NIST SP 800-57 Part 1 Table 1",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Cryptoperiod Management",
    implementationGuidance:
      "1. Establish cryptoperiod schedules aligned with NIST SP 800-57 Table 1 recommendations. 2. Configure automated expiration tracking for all active keys. 3. Implement pre-expiration alerts at 30, 60, and 90 days before cryptoperiod end. 4. Define originator and recipient usage periods for symmetric keys. 5. Establish transition procedures for keys approaching end of cryptoperiod. 6. Document cryptoperiod extension approval process for exceptional circumstances.",
    testingProcedure:
      "Review cryptoperiod assignments against NIST SP 800-57 Table 1. Verify automated expiration monitoring and pre-expiration alerting functionality through test scenarios.",
    evidenceRequired: [
      "Cryptoperiod schedule by key type",
      "Automated expiration tracking configuration",
      "Pre-expiration alert records",
      "Cryptoperiod extension approvals",
      "Key lifecycle status reports",
    ],
  },
  {
    id: "nist800-57-007",
    name: "Key Rotation Schedules",
    description:
      "Implement systematic key rotation procedures ensuring timely replacement of cryptographic keys before cryptoperiod expiration without service disruption",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Key Rotation",
    implementationGuidance:
      "1. Define rotation schedules for each key type (e.g., TLS certificates annually, signing keys every 2 years). 2. Implement automated key rotation for symmetric encryption keys. 3. Establish overlap periods where both old and new keys are valid during transition. 4. Test key rotation procedures in staging environments before production execution. 5. Coordinate rotation timing with dependent systems and business operations. 6. Maintain rotation history logs including old key deactivation and new key activation timestamps.",
    testingProcedure:
      "Review key rotation schedule compliance and verify automated rotation mechanisms. Conduct rotation dry-run exercises to confirm zero-downtime key transitions.",
    evidenceRequired: [
      "Key rotation schedule document",
      "Automated rotation configuration",
      "Rotation execution logs",
      "Overlap period management records",
      "Rotation test results from staging",
    ],
  },
  {
    id: "nist800-57-008",
    name: "Key Compromise Response",
    description:
      "Establish and maintain key compromise response procedures for immediate revocation, replacement, and forensic investigation when key compromise is suspected or confirmed per NIST SP 800-57 Part 2",
    category: "organizational",
    priority: "critical",
    framework: "NIST 800-57",
    domain: "Key Revocation",
    implementationGuidance:
      "1. Define key compromise indicators and detection mechanisms. 2. Establish emergency key revocation procedures with defined SLAs (within 4 hours for critical keys). 3. Implement CRL and OCSP infrastructure for certificate revocation. 4. Develop compromise assessment procedures to determine scope and impact. 5. Create key replacement procedures that minimize service disruption. 6. Define communication protocols for notifying affected parties and regulatory authorities.",
    testingProcedure:
      "Review key compromise response plan completeness and conduct tabletop exercises simulating compromise scenarios. Verify CRL/OCSP update latency meets defined SLAs.",
    evidenceRequired: [
      "Key compromise response plan",
      "Emergency revocation procedure records",
      "CRL/OCSP configuration documentation",
      "Tabletop exercise results",
      "Compromise notification templates",
    ],
  },
  {
    id: "nist800-57-009",
    name: "Key Destruction Procedures",
    description:
      "Implement secure key destruction procedures ensuring cryptographic keys are irreversibly destroyed when no longer needed per NIST SP 800-57 Part 1 Section 8.4 and NIST SP 800-88",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Key Destruction",
    implementationGuidance:
      "1. Define key destruction triggers: cryptoperiod expiration, compromise, decommissioning. 2. Implement zeroization procedures for keys in HSMs per FIPS 140-2 requirements. 3. Apply NIST SP 800-88 media sanitization for keys stored on disk or in backup media. 4. Require dual-control authorization for destruction of high-value keys. 5. Maintain destruction certificates documenting method, date, personnel, and verification. 6. Verify destruction completeness through independent confirmation of key inaccessibility.",
    testingProcedure:
      "Review key destruction procedures and verify zeroization capability of HSMs. Test that destroyed keys cannot be recovered from any backup or archive location.",
    evidenceRequired: [
      "Key destruction policy and procedures",
      "Zeroization verification records",
      "Destruction certificates",
      "Dual-control authorization logs",
      "Post-destruction verification evidence",
    ],
  },
  {
    id: "nist800-57-010",
    name: "Key Inventory Management",
    description:
      "Maintain a comprehensive inventory of all cryptographic keys across the organization including metadata, status, ownership, and lifecycle stage per NIST SP 800-57 Part 2 Section 6.1",
    category: "organizational",
    priority: "high",
    framework: "NIST 800-57",
    domain: "HSM/KMS Governance",
    implementationGuidance:
      "1. Deploy centralized key management system (KMS) for inventory tracking. 2. Record key metadata: algorithm, length, purpose, owner, creation date, expiration, status. 3. Implement automated discovery to identify unmanaged or orphaned keys. 4. Conduct quarterly key inventory reconciliation. 5. Classify keys by sensitivity level and assign risk ratings. 6. Generate key inventory reports for management and audit review.",
    testingProcedure:
      "Review key inventory completeness by comparing KMS records against deployed systems. Verify key metadata accuracy through sampling and cross-referencing with system configurations.",
    evidenceRequired: [
      "Key inventory database/KMS records",
      "Key metadata schema documentation",
      "Quarterly reconciliation reports",
      "Automated discovery scan results",
      "Key classification matrix",
    ],
  },
  {
    id: "nist800-57-011",
    name: "Algorithm Selection and Approval",
    description:
      "Establish an algorithm selection process ensuring only NIST-approved cryptographic algorithms are used with appropriate key lengths per NIST SP 800-57 and SP 800-131A Rev. 2",
    category: "technical",
    priority: "critical",
    framework: "NIST 800-57",
    domain: "Key Generation",
    implementationGuidance:
      "1. Maintain approved algorithm list aligned with SP 800-131A transition guidance. 2. Prohibit deprecated algorithms (DES, 3DES after 2023, SHA-1 for digital signatures). 3. Implement technical controls blocking non-approved algorithm usage. 4. Establish algorithm agility to support future algorithm transitions. 5. Monitor NIST post-quantum cryptography standardization for migration planning. 6. Conduct annual review of approved algorithm list against current NIST guidance.",
    testingProcedure:
      "Review approved algorithm list against NIST SP 800-131A recommendations. Scan systems for deprecated algorithm usage and verify technical blocking controls.",
    evidenceRequired: [
      "Approved algorithm list",
      "Algorithm deprecation schedule",
      "System scan results for non-approved algorithms",
      "Algorithm agility assessment",
      "Annual algorithm review records",
    ],
  },
  {
    id: "nist800-57-012",
    name: "Key Agreement Protocols",
    description:
      "Implement NIST-approved key agreement schemes for establishing shared secrets between parties per NIST SP 800-56A Rev. 3 (ECC) and SP 800-56B Rev. 2 (IFC)",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Key Distribution",
    implementationGuidance:
      "1. Deploy SP 800-56A compliant ECC-based key agreement (ECDH) with approved curves (P-256, P-384). 2. Implement key derivation functions per SP 800-56C for deriving keying material. 3. Include key confirmation steps to verify successful agreement. 4. Implement domain parameter validation per scheme requirements. 5. Document approved key agreement schemes and their usage contexts. 6. Validate implementation against NIST CAVP test vectors.",
    testingProcedure:
      "Review key agreement protocol implementations against SP 800-56A/B specifications. Verify CAVP validation and test key confirmation mechanisms.",
    evidenceRequired: [
      "Key agreement scheme documentation",
      "CAVP validation certificates",
      "Key derivation function configuration",
      "Domain parameter validation records",
      "Key confirmation test results",
    ],
  },
  {
    id: "nist800-57-013",
    name: "Key Backup and Recovery",
    description:
      "Implement secure key backup and recovery procedures ensuring key availability while maintaining confidentiality and integrity of backed-up key material",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Key Escrow/Recovery",
    implementationGuidance:
      "1. Encrypt key backups using separate key encryption keys (KEKs) stored independently. 2. Store key backups in geographically separate secure locations. 3. Implement split-knowledge backup schemes requiring multiple parties for recovery. 4. Test key recovery procedures at least annually. 5. Maintain backup inventory with location, encryption method, and responsible custodians. 6. Define maximum acceptable key recovery time objectives aligned with business continuity requirements.",
    testingProcedure:
      "Review key backup procedures and verify encryption of backup material. Conduct key recovery test exercise and measure recovery time against defined objectives.",
    evidenceRequired: [
      "Key backup policy and procedures",
      "Backup encryption configuration",
      "Geographic separation documentation",
      "Annual recovery test results",
      "Backup inventory records",
    ],
  },
  {
    id: "nist800-57-014",
    name: "Audit Logging of Key Operations",
    description:
      "Implement comprehensive audit logging for all cryptographic key lifecycle operations including generation, distribution, usage, rotation, and destruction",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "HSM/KMS Governance",
    implementationGuidance:
      "1. Configure logging for all key management operations in KMS and HSM systems. 2. Capture operator identity, timestamp, operation type, key identifier, and result for each event. 3. Protect log integrity through cryptographic signing or write-once storage. 4. Implement real-time alerting for anomalous key operations. 5. Retain key operation logs per organizational retention policy (minimum 7 years for financial institutions). 6. Integrate key management logs with enterprise SIEM for correlation analysis.",
    testingProcedure:
      "Review audit log configuration for completeness of captured events. Verify log integrity protection mechanisms and test alerting for unauthorized key operations.",
    evidenceRequired: [
      "Audit logging configuration documentation",
      "Sample key operation audit logs",
      "Log integrity protection evidence",
      "SIEM integration records",
      "Anomaly alerting configuration",
    ],
  },
  {
    id: "nist800-57-015",
    name: "Split Knowledge and Dual Control",
    description:
      "Implement split knowledge and dual control procedures for high-value key operations ensuring no single individual can compromise key security per NIST SP 800-57 Part 2",
    category: "organizational",
    priority: "critical",
    framework: "NIST 800-57",
    domain: "HSM/KMS Governance",
    implementationGuidance:
      "1. Define operations requiring split knowledge (root key generation, HSM initialization). 2. Implement M-of-N secret sharing schemes for critical key material. 3. Assign key custodians from different organizational units to prevent collusion. 4. Establish key custodian ceremonies with independent witnesses. 5. Document custodian responsibilities, alternates, and succession procedures. 6. Conduct annual review of custodian assignments and separation of duties.",
    testingProcedure:
      "Review split knowledge and dual control procedures for completeness. Observe a key ceremony to verify multi-party participation and proper documentation.",
    evidenceRequired: [
      "Split knowledge policy",
      "M-of-N configuration documentation",
      "Key custodian assignment records",
      "Key ceremony logs with witness signatures",
      "Annual custodian review records",
    ],
  },
  {
    id: "nist800-57-016",
    name: "Key Hierarchy Management",
    description:
      "Establish and maintain a well-defined key hierarchy with appropriate levels of protection increasing with key hierarchy level per NIST SP 800-57 Part 1 Section 8.1.5",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "HSM/KMS Governance",
    implementationGuidance:
      "1. Define key hierarchy levels: master keys, key encryption keys (KEKs), data encryption keys (DEKs). 2. Store master keys exclusively in FIPS 140-2 Level 3+ HSMs. 3. Protect KEKs with master keys and store in HSMs or secure key stores. 4. Allow DEKs to be managed programmatically with appropriate access controls. 5. Document key derivation relationships and dependencies. 6. Implement key hierarchy visualization for operational and audit purposes.",
    testingProcedure:
      "Review key hierarchy documentation and verify protection levels increase with hierarchy level. Validate master key storage in HSMs and KEK protection mechanisms.",
    evidenceRequired: [
      "Key hierarchy diagram",
      "Master key protection documentation",
      "KEK management procedures",
      "DEK access control configuration",
      "Key derivation relationship records",
    ],
  },
  {
    id: "nist800-57-017",
    name: "Transport Key Security",
    description:
      "Implement secure transport key management for protecting cryptographic keys during transmission between systems or organizations",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Key Distribution",
    implementationGuidance:
      "1. Establish transport keys (KEKs) dedicated to key distribution operations. 2. Rotate transport keys on a defined schedule independent of protected key rotation. 3. Use asymmetric key wrapping (RSA-OAEP, AES Key Wrap per SP 800-38F) for transport. 4. Implement key transport acknowledgment and confirmation protocols. 5. Maintain separate transport keys for each communication channel or partner. 6. Log all key transport events including source, destination, and transport key used.",
    testingProcedure:
      "Review transport key management procedures and verify key wrapping algorithm compliance. Test key transport confirmation mechanisms between systems.",
    evidenceRequired: [
      "Transport key management procedures",
      "Key wrapping algorithm configuration",
      "Transport key rotation records",
      "Key transport event logs",
      "Partner transport key agreements",
    ],
  },
  {
    id: "nist800-57-018",
    name: "Public Key Infrastructure Management",
    description:
      "Manage public key infrastructure (PKI) components including certificate authorities, registration authorities, and certificate lifecycle per NIST SP 800-57 Part 3",
    category: "technical",
    priority: "high",
    framework: "NIST 800-57",
    domain: "Key Distribution",
    implementationGuidance:
      "1. Establish certificate policy (CP) and certification practice statement (CPS). 2. Implement offline root CA with online issuing CAs in tiered PKI architecture. 3. Configure certificate profiles with appropriate extensions per RFC 5280. 4. Implement CRL distribution points and OCSP responders for revocation checking. 5. Establish certificate enrollment, renewal, and revocation workflows. 6. Conduct annual PKI health assessment including CA key ceremony audits.",
    testingProcedure:
      "Review CP/CPS documentation and verify PKI architecture compliance. Test certificate lifecycle operations including enrollment, renewal, and revocation.",
    evidenceRequired: [
      "Certificate Policy (CP)",
      "Certification Practice Statement (CPS)",
      "PKI architecture diagram",
      "Certificate profile documentation",
      "PKI health assessment report",
    ],
  },
  {
    id: "nist800-57-019",
    name: "Key Metadata Management",
    description:
      "Maintain comprehensive metadata for all cryptographic keys including purpose, owner, permissions, associations, and lifecycle attributes per NIST SP 800-57 Part 2",
    category: "organizational",
    priority: "medium",
    framework: "NIST 800-57",
    domain: "HSM/KMS Governance",
    implementationGuidance:
      "1. Define required metadata fields: key ID, algorithm, length, creation date, expiration, owner, purpose, classification. 2. Implement metadata validation at key creation to ensure completeness. 3. Associate keys with applications, systems, and data assets they protect. 4. Track key state transitions (pre-active, active, deactivated, compromised, destroyed). 5. Implement metadata search and reporting capabilities. 6. Synchronize metadata across primary and backup KMS instances.",
    testingProcedure:
      "Review key metadata completeness by sampling key records from KMS. Verify metadata accuracy against deployed key configurations and state transition tracking.",
    evidenceRequired: [
      "Key metadata schema definition",
      "Metadata completeness validation rules",
      "Key-to-application association records",
      "Key state transition logs",
      "Metadata synchronization verification",
    ],
  },
  {
    id: "nist800-57-020",
    name: "Emergency Key Recovery",
    description:
      "Establish emergency key recovery procedures for business continuity scenarios including personnel unavailability, system failures, and disaster recovery",
    category: "organizational",
    priority: "critical",
    framework: "NIST 800-57",
    domain: "Key Escrow/Recovery",
    implementationGuidance:
      "1. Define emergency key recovery scenarios and trigger conditions. 2. Establish alternate key custodians and succession procedures. 3. Store emergency recovery materials in geographically separate bank vaults or escrow facilities. 4. Implement emergency access break-glass procedures with post-event review. 5. Test emergency recovery procedures semi-annually with different personnel. 6. Document regulatory and legal requirements for key recovery (e.g., lawful intercept compliance).",
    testingProcedure:
      "Review emergency key recovery plan completeness and verify alternate custodian availability. Conduct semi-annual emergency recovery drill and evaluate recovery time performance.",
    evidenceRequired: [
      "Emergency key recovery plan",
      "Alternate custodian assignments",
      "Escrow facility agreements",
      "Break-glass procedure documentation",
      "Semi-annual recovery drill results",
    ],
  },
];

// ============================================
// OCC INTERPRETIVE LETTERS
// Crypto & DLT Activity Authorization for Banks - 18 Controls
// ============================================

export const OCC_INTERPRETIVE_LETTER_CONTROLS: ComplianceControl[] = [
  {
    id: "occ-il-001",
    name: "Pre-Notification to OCC for New Activities",
    description:
      "Submit pre-notification to the OCC Supervisory Office before engaging in new or novel cryptocurrency custody, stablecoin, or DLT-related activities as required under OCC Interpretive Letters and subsequent guidance",
    category: "organizational",
    priority: "critical",
    framework: "OCC Interpretive Letters",
    domain: "IL 1170 - Crypto Custody Authority",
    implementationGuidance:
      "1. Identify all proposed crypto-related activities requiring OCC notification. 2. Prepare comprehensive activity description including risk assessment. 3. Submit notification to assigned OCC Supervisory Office at least 90 days before launch. 4. Include board resolution authorizing the proposed activity. 5. Demonstrate adequacy of risk management infrastructure. 6. Address OCC supervisory feedback and obtain non-objection before proceeding.",
    testingProcedure:
      "Review OCC notification submissions and supervisory correspondence. Verify that no crypto-related activities were launched without required pre-notification and non-objection.",
    evidenceRequired: [
      "OCC notification filing documentation",
      "Board resolution authorizing activities",
      "Risk assessment for new activities",
      "OCC supervisory correspondence",
      "Non-objection confirmation",
    ],
  },
  {
    id: "occ-il-002",
    name: "Bank Authority for Cryptocurrency Custody",
    description:
      "Establish bank authority to provide cryptocurrency custody services as a modern form of traditional banking custody activities per OCC Interpretive Letter 1170 (July 2020)",
    category: "legal",
    priority: "critical",
    framework: "OCC Interpretive Letters",
    domain: "IL 1170 - Crypto Custody Authority",
    implementationGuidance:
      "1. Document legal analysis establishing custody authority under 12 USC 92a and applicable state law. 2. Demonstrate that cryptocurrency custody is a logical extension of existing banking custody powers. 3. Implement custody-specific risk management controls for digital assets. 4. Establish safekeeping procedures for private keys and digital asset management. 5. Develop client agreements specific to cryptocurrency custody services. 6. Ensure compliance with all applicable BSA/AML requirements for custody clients.",
    testingProcedure:
      "Review legal authority analysis and verify custody service documentation. Confirm that custody operations align with IL 1170 parameters and applicable banking law.",
    evidenceRequired: [
      "Legal authority memorandum citing IL 1170",
      "Custody service client agreements",
      "Risk management framework for crypto custody",
      "BSA/AML program for custody services",
      "Board approval of custody authority",
    ],
  },
  {
    id: "occ-il-003",
    name: "Risk Assessment for New Crypto Activities",
    description:
      "Conduct comprehensive risk assessment covering operational, compliance, credit, market, liquidity, and strategic risks before commencing any cryptocurrency or DLT-related banking activity",
    category: "organizational",
    priority: "critical",
    framework: "OCC Interpretive Letters",
    domain: "IL 1172 - Cryptocurrency Custody",
    implementationGuidance:
      "1. Identify all risk categories applicable to proposed crypto activity. 2. Assess operational risk including technology, cybersecurity, and key management. 3. Evaluate compliance risk including BSA/AML, sanctions, and consumer protection. 4. Analyze market and liquidity risks for digital asset exposure. 5. Quantify strategic and reputational risk to the institution. 6. Present risk assessment to board or risk committee for approval before activity commencement.",
    testingProcedure:
      "Review risk assessment documentation for comprehensiveness across all risk categories. Verify board or risk committee approval and ongoing risk monitoring procedures.",
    evidenceRequired: [
      "Comprehensive risk assessment document",
      "Risk category analysis worksheets",
      "Board/risk committee approval minutes",
      "Ongoing monitoring framework",
      "Risk appetite alignment documentation",
    ],
  },
  {
    id: "occ-il-004",
    name: "Stablecoin Reserve Holding Authority",
    description:
      "Establish bank authority to hold stablecoin reserves including U.S. dollar deposits backing stablecoins per OCC Interpretive Letter 1183 (September 2020)",
    category: "legal",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1183 - Stablecoin Reserve Services",
    implementationGuidance:
      "1. Document legal basis for accepting stablecoin reserve deposits per IL 1183. 2. Establish reserve account structures that ensure 1:1 backing verification. 3. Implement daily reserve attestation procedures. 4. Define eligible reserve asset types and concentration limits. 5. Establish reporting obligations to stablecoin issuer and regulators. 6. Implement controls to prevent commingling of reserve and operating funds.",
    testingProcedure:
      "Review stablecoin reserve holding arrangements and verify legal authority documentation. Test daily attestation procedures and reserve adequacy calculations.",
    evidenceRequired: [
      "Legal authority analysis citing IL 1183",
      "Reserve account structure documentation",
      "Daily attestation reports",
      "Reserve composition policy",
      "Commingling prevention controls",
    ],
  },
  {
    id: "occ-il-005",
    name: "Independent Verification of Reserves",
    description:
      "Implement independent verification procedures to confirm that stablecoin reserves are adequate, properly segregated, and composed of eligible assets",
    category: "organizational",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1174 - Stablecoin Reserves",
    implementationGuidance:
      "1. Engage independent public accounting firm for reserve verification. 2. Conduct monthly reserve adequacy attestation (at minimum). 3. Verify reserve composition against eligible asset requirements. 4. Confirm segregation of reserves from bank operational assets. 5. Report verification results to stablecoin issuer and internal governance. 6. Remediate any deficiencies identified within 24 hours of discovery.",
    testingProcedure:
      "Review independent verification reports and auditor qualifications. Verify frequency of attestation meets or exceeds monthly requirements and test remediation response times.",
    evidenceRequired: [
      "Independent auditor engagement letter",
      "Monthly reserve attestation reports",
      "Reserve composition verification",
      "Segregation confirmation",
      "Deficiency remediation records",
    ],
  },
  {
    id: "occ-il-006",
    name: "DLT Network Participation Authority",
    description:
      "Establish bank authority to participate in distributed ledger technology (DLT) networks including operating nodes for payment and settlement purposes per OCC Interpretive Letter 1184 (January 2021)",
    category: "legal",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1184 - DLT Payment Networks",
    implementationGuidance:
      "1. Document legal basis for DLT network participation per IL 1184. 2. Evaluate specific DLT networks for safety, soundness, and compliance suitability. 3. Assess governance structure of proposed DLT networks. 4. Implement node operation security controls meeting banking standards. 5. Establish service level agreements for DLT network uptime and performance. 6. Define exit strategy and contingency plans for DLT network disruptions.",
    testingProcedure:
      "Review DLT network participation authority analysis and network evaluation documentation. Verify node operation security controls and contingency planning.",
    evidenceRequired: [
      "Legal authority analysis citing IL 1184",
      "DLT network evaluation report",
      "Node operation security assessment",
      "SLA documentation",
      "Contingency and exit strategy plans",
    ],
  },
  {
    id: "occ-il-007",
    name: "DLT Payment Validation",
    description:
      "Implement controls for validating and settling payments on DLT networks ensuring accuracy, finality, and compliance with payment system requirements",
    category: "technical",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1184 - DLT Payment Networks",
    implementationGuidance:
      "1. Establish transaction validation procedures for DLT-based payments. 2. Implement real-time sanctions screening for all DLT transactions. 3. Define settlement finality criteria specific to the DLT network consensus mechanism. 4. Monitor for double-spend risks and consensus failures. 5. Implement transaction reconciliation between DLT records and bank ledger systems. 6. Establish error resolution procedures for failed or disputed DLT payments.",
    testingProcedure:
      "Review payment validation controls and sanctions screening integration. Test reconciliation procedures between DLT and traditional bank systems for accuracy.",
    evidenceRequired: [
      "Payment validation procedures",
      "Sanctions screening integration documentation",
      "Settlement finality criteria",
      "Reconciliation reports",
      "Error resolution procedure records",
    ],
  },
  {
    id: "occ-il-008",
    name: "DLT Node Operation Risk Management",
    description:
      "Manage operational risks associated with operating DLT nodes including infrastructure security, consensus participation, and network governance responsibilities",
    category: "technical",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1184 - DLT Payment Networks",
    implementationGuidance:
      "1. Deploy DLT nodes within the bank's secure infrastructure perimeter. 2. Implement node hardening and configuration management per banking security standards. 3. Monitor node performance, connectivity, and consensus participation metrics. 4. Establish procedures for network upgrades and protocol changes. 5. Implement key management for node identity and signing keys. 6. Define responsibilities and liabilities related to consensus participation.",
    testingProcedure:
      "Review node security configuration and monitor performance metrics. Verify incident response procedures for node failures and consensus disruptions.",
    evidenceRequired: [
      "Node security configuration documentation",
      "Performance monitoring dashboards",
      "Network upgrade procedures",
      "Node key management records",
      "Incident response procedure for node failures",
    ],
  },
  {
    id: "occ-il-009",
    name: "Stablecoin Reserve Management Controls",
    description:
      "Implement comprehensive controls for managing stablecoin reserves held by the bank including investment, liquidity, and reporting requirements",
    category: "organizational",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1183 - Stablecoin Reserve Services",
    implementationGuidance:
      "1. Establish investment policy for reserve assets limiting to high-quality liquid assets. 2. Implement daily mark-to-market valuation of reserve holdings. 3. Define liquidity requirements ensuring reserves can meet redemption demands. 4. Establish automated monitoring for reserve-to-issuance parity. 5. Implement reporting to stablecoin issuer on reserve status. 6. Conduct stress testing of reserve adequacy under adverse market conditions.",
    testingProcedure:
      "Review reserve management controls and investment policy compliance. Test reserve-to-issuance monitoring and stress testing procedures.",
    evidenceRequired: [
      "Reserve investment policy",
      "Daily valuation reports",
      "Liquidity analysis documentation",
      "Parity monitoring records",
      "Stress testing results",
    ],
  },
  {
    id: "occ-il-010",
    name: "Settlement Finality on DLT",
    description:
      "Establish clear criteria for settlement finality on DLT networks used for banking payment and settlement activities ensuring legal certainty of completed transactions",
    category: "legal",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1184 - DLT Payment Networks",
    implementationGuidance:
      "1. Define settlement finality criteria based on DLT consensus mechanism (e.g., block confirmations). 2. Obtain legal opinion on enforceability of DLT settlement as final under applicable law. 3. Establish minimum confirmation thresholds before treating settlements as final. 4. Implement monitoring for chain reorganizations that could affect finality. 5. Define procedures for handling settlements impacted by consensus failures. 6. Document finality standards in client agreements and operational procedures.",
    testingProcedure:
      "Review settlement finality criteria and legal opinions. Test monitoring systems for chain reorganization detection and verify confirmation threshold configurations.",
    evidenceRequired: [
      "Settlement finality policy",
      "Legal opinion on DLT settlement finality",
      "Confirmation threshold configuration",
      "Chain reorganization monitoring records",
      "Client agreement finality provisions",
    ],
  },
  {
    id: "occ-il-011",
    name: "Board Oversight of Crypto Activities",
    description:
      "Ensure board of directors provides effective oversight of all cryptocurrency and DLT-related activities including strategic direction, risk appetite, and ongoing monitoring",
    category: "organizational",
    priority: "critical",
    framework: "OCC Interpretive Letters",
    domain: "IL 1170 - Crypto Custody Authority",
    implementationGuidance:
      "1. Present crypto activity proposals to board for strategic alignment review. 2. Establish board-approved risk appetite for crypto and DLT activities. 3. Provide quarterly board reporting on crypto activity performance and risk metrics. 4. Ensure board members receive training on digital asset risks and opportunities. 5. Establish board-level or committee-level oversight responsibility for crypto activities. 6. Document board challenge and deliberation on crypto-related decisions.",
    testingProcedure:
      "Review board meeting minutes for crypto activity oversight discussions. Verify board training completion and quarterly reporting cadence.",
    evidenceRequired: [
      "Board meeting minutes with crypto discussions",
      "Board-approved risk appetite statement",
      "Quarterly crypto activity reports",
      "Board training records",
      "Committee charter for digital asset oversight",
    ],
  },
  {
    id: "occ-il-012",
    name: "Third-Party Vendor Management for DLT",
    description:
      "Apply OCC third-party risk management guidance (OCC Bulletin 2023-17) to all vendors providing DLT, cryptocurrency, and digital asset services to the bank",
    category: "organizational",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1172 - Cryptocurrency Custody",
    implementationGuidance:
      "1. Conduct comprehensive due diligence on all DLT and crypto service providers. 2. Assess vendor financial condition, operational capability, and compliance programs. 3. Include contractual provisions for audit rights, data protection, and incident notification. 4. Implement ongoing vendor performance monitoring with defined KPIs. 5. Develop contingency plans for vendor failure or service disruption. 6. Report critical vendor relationships to the board and OCC as required.",
    testingProcedure:
      "Review vendor due diligence files for completeness per OCC Bulletin 2023-17. Verify ongoing monitoring activities and contingency plan adequacy.",
    evidenceRequired: [
      "Vendor due diligence packages",
      "Risk assessment of crypto vendors",
      "Contractual agreements with required provisions",
      "Ongoing monitoring reports",
      "Contingency and exit planning documentation",
    ],
  },
  {
    id: "occ-il-013",
    name: "Customer Due Diligence for Crypto Services",
    description:
      "Implement enhanced customer due diligence (CDD) procedures for customers utilizing cryptocurrency custody, stablecoin reserve, or DLT payment services",
    category: "organizational",
    priority: "critical",
    framework: "OCC Interpretive Letters",
    domain: "IL 1172 - Cryptocurrency Custody",
    implementationGuidance:
      "1. Establish risk-based CDD procedures specific to crypto service customers. 2. Implement enhanced due diligence (EDD) for high-risk crypto customers. 3. Verify source of digital assets through blockchain analytics and documentation. 4. Screen customers against OFAC SDN list and other sanctions databases. 5. Monitor ongoing customer activity for suspicious patterns. 6. Train relationship managers on crypto-specific red flags and typologies.",
    testingProcedure:
      "Review CDD/EDD procedures and sample customer files for compliance. Test sanctions screening integration and blockchain analytics deployment.",
    evidenceRequired: [
      "CDD/EDD procedures for crypto customers",
      "Customer risk rating methodology",
      "Blockchain analytics tool deployment records",
      "Sanctions screening documentation",
      "Training records for relationship managers",
    ],
  },
  {
    id: "occ-il-014",
    name: "Operational Risk Management for New Activities",
    description:
      "Assess and mitigate operational risks unique to cryptocurrency and DLT activities including technology, cybersecurity, personnel, and process risks",
    category: "organizational",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1172 - Cryptocurrency Custody",
    implementationGuidance:
      "1. Conduct operational risk and control self-assessment (RCSA) for crypto activities. 2. Identify key risk indicators (KRIs) specific to digital asset operations. 3. Implement control testing program for crypto-specific operational controls. 4. Establish incident tracking and root cause analysis for crypto operational events. 5. Define operational risk capital allocation for crypto activities. 6. Report operational risk metrics to risk committee on a monthly basis.",
    testingProcedure:
      "Review RCSA documentation for crypto activities and verify KRI monitoring. Test control effectiveness through sample operational scenarios.",
    evidenceRequired: [
      "Operational RCSA for crypto activities",
      "KRI dashboard and monitoring records",
      "Control testing results",
      "Incident tracking log",
      "Risk committee reporting packages",
    ],
  },
  {
    id: "occ-il-015",
    name: "Compliance with Existing Banking Law",
    description:
      "Ensure all cryptocurrency and DLT activities comply with existing banking laws, regulations, and safety and soundness standards applicable to national banks",
    category: "legal",
    priority: "critical",
    framework: "OCC Interpretive Letters",
    domain: "IL 1170 - Crypto Custody Authority",
    implementationGuidance:
      "1. Map crypto activities to applicable banking regulations (12 USC, 12 CFR). 2. Verify compliance with Bank Secrecy Act, anti-money laundering, and sanctions requirements. 3. Ensure crypto activities meet safety and soundness standards under 12 CFR Part 30. 4. Comply with consumer protection requirements for retail crypto services. 5. Maintain capital adequacy for risks arising from crypto activities. 6. Coordinate with legal counsel on evolving regulatory expectations for bank crypto activities.",
    testingProcedure:
      "Review regulatory mapping for crypto activities and verify compliance across all applicable banking requirements. Test BSA/AML and consumer protection compliance for crypto services.",
    evidenceRequired: [
      "Regulatory mapping matrix for crypto activities",
      "BSA/AML compliance assessment",
      "Safety and soundness evaluation",
      "Consumer protection compliance records",
      "Capital adequacy analysis for crypto exposures",
    ],
  },
  {
    id: "occ-il-016",
    name: "Interagency Coordination",
    description:
      "Coordinate with other federal and state regulatory agencies on cryptocurrency and DLT activities as directed by OCC and interagency guidance",
    category: "organizational",
    priority: "medium",
    framework: "OCC Interpretive Letters",
    domain: "IL 1170 - Crypto Custody Authority",
    implementationGuidance:
      "1. Monitor interagency statements on crypto-asset activities (FDIC, Federal Reserve, OCC joint statements). 2. Respond to interagency information requests within required timeframes. 3. Coordinate with state regulators on crypto activities with multi-state implications. 4. Participate in interagency working groups on digital asset regulation. 5. Align crypto risk management with interagency examination expectations. 6. Document all interagency communications related to crypto activities.",
    testingProcedure:
      "Review interagency coordination activities and communications log. Verify timely response to regulatory inquiries and alignment with joint statements.",
    evidenceRequired: [
      "Interagency communications log",
      "Joint statement compliance assessment",
      "Regulatory inquiry response records",
      "Multi-state coordination documentation",
      "Examination preparation records",
    ],
  },
  {
    id: "occ-il-017",
    name: "Innovation Pilot Programs",
    description:
      "Establish structured pilot programs for testing new cryptocurrency and DLT activities with appropriate risk boundaries, monitoring, and escalation procedures",
    category: "organizational",
    priority: "medium",
    framework: "OCC Interpretive Letters",
    domain: "IL 1170 - Crypto Custody Authority",
    implementationGuidance:
      "1. Define pilot program governance including sponsorship, objectives, and success criteria. 2. Establish risk boundaries including transaction volume and exposure limits. 3. Implement enhanced monitoring and reporting during pilot phase. 4. Define go/no-go criteria for transitioning from pilot to production. 5. Conduct post-pilot risk assessment before scaling. 6. Document lessons learned and integrate into operational procedures.",
    testingProcedure:
      "Review pilot program governance documentation and verify adherence to risk boundaries. Evaluate post-pilot risk assessments and go/no-go decision documentation.",
    evidenceRequired: [
      "Pilot program governance charter",
      "Risk boundary documentation",
      "Enhanced monitoring reports",
      "Go/no-go decision records",
      "Post-pilot assessment and lessons learned",
    ],
  },
  {
    id: "occ-il-018",
    name: "Technology Risk Assessment for Crypto Infrastructure",
    description:
      "Conduct technology risk assessments for all systems supporting cryptocurrency and DLT activities per OCC guidance on technology risk management",
    category: "technical",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1172 - Cryptocurrency Custody",
    implementationGuidance:
      "1. Inventory all technology systems supporting crypto and DLT activities. 2. Conduct technology risk assessment per OCC Bulletin 2023-38 (Technology Risk). 3. Evaluate blockchain protocol security including smart contract vulnerabilities. 4. Assess key management technology for cryptographic controls. 5. Perform penetration testing and vulnerability scanning of crypto infrastructure. 6. Establish technology change management procedures specific to crypto systems.",
    testingProcedure:
      "Review technology risk assessment documentation and verify coverage of all crypto systems. Validate penetration testing and vulnerability management program effectiveness.",
    evidenceRequired: [
      "Technology inventory for crypto systems",
      "Technology risk assessment report",
      "Penetration testing results",
      "Vulnerability scanning reports",
      "Change management procedure documentation",
    ],
  },
  {
    id: "occ-il-019",
    name: "Bank Authority to Hold Cryptocurrency for Network Fee Payments",
    description:
      "OCC Interpretive Letter 1186 (November 2025) confirms that national banks and federal savings associations may acquire and hold cryptocurrency necessary to pay network fees (gas fees) associated with blockchain-based transactions. Banks must implement adequate risk management controls, including board-approved policies, liquidity risk monitoring for crypto holdings, BSA/AML compliance for fee-related transactions, and operational controls for private key management related to fee payment wallets.",
    category: "legal",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1186 - Crypto Network Fee Holdings",
    implementationGuidance:
      "1. Obtain board resolution approving cryptocurrency holdings for network fee payments. 2. Establish segregated fee payment wallets separate from custody wallets. 3. Implement gas fee transaction logging and reconciliation procedures. 4. Configure BSA/AML screening for all fee-related transactions. 5. Conduct liquidity risk assessment for crypto holdings used for fees. 6. Document private key management procedures specific to fee payment wallets.",
    testingProcedure:
      "Review board resolution and policy documentation for crypto fee holdings. Verify wallet segregation architecture and reconciliation procedures for network fee payments.",
    evidenceRequired: [
      "Board resolution approving crypto fee holdings",
      "Fee payment wallet segregation evidence",
      "Gas fee transaction logs",
      "BSA/AML screening for fee transactions",
      "Liquidity risk assessment for crypto holdings",
      "Private key management procedures for fee wallets",
      "Reconciliation reports for network fee payments",
    ],
  },
  {
    id: "occ-il-020",
    name: "Risk Management for Cryptocurrency Network Fee Holdings",
    description:
      "Supporting risk management requirements under IL 1186 for banks holding cryptocurrency to pay network fees. Banks must establish wallet segregation between fee payment wallets and custody wallets, implement real-time monitoring of fee wallet balances, maintain reconciliation procedures for all network fee transactions, and ensure compliance with concentration limits on crypto holdings used for fee payments.",
    category: "technical",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1186 - Crypto Network Fee Holdings",
    implementationGuidance:
      "1. Design and implement wallet segregation architecture separating fee payment wallets from custody wallets. 2. Deploy real-time balance monitoring dashboards for fee wallets. 3. Establish daily reconciliation procedures for all network fee transactions. 4. Define and enforce concentration limits on crypto holdings for fee payments. 5. Maintain comprehensive fee transaction audit trail with timestamps and amounts.",
    testingProcedure:
      "Review fee wallet segregation architecture and verify real-time monitoring capabilities. Test daily reconciliation reports and validate concentration limit compliance.",
    evidenceRequired: [
      "Fee wallet segregation architecture documentation",
      "Real-time balance monitoring dashboards",
      "Daily reconciliation reports",
      "Concentration limit compliance reports",
      "Fee transaction audit trail",
    ],
  },
  {
    id: "occ-il-021",
    name: "National Bank Authority for Riskless Principal Cryptocurrency Transactions",
    description:
      "OCC Interpretive Letter 1188 (December 2025) authorizes national banks to execute cryptocurrency buy/sell transactions on behalf of customers on a riskless principal basis. Banks must simultaneously match customer orders with offsetting market transactions, maintaining zero net exposure. Requirements include real-time order matching systems, pre-trade risk checks, customer suitability assessments, best execution obligations, and comprehensive transaction reporting to regulators.",
    category: "legal",
    priority: "critical",
    framework: "OCC Interpretive Letters",
    domain: "IL 1188 - Riskless Principal Crypto Transactions",
    implementationGuidance:
      "1. Obtain board approval for riskless principal cryptocurrency trading program. 2. Implement real-time order matching system ensuring simultaneous customer and market transactions. 3. Configure pre-trade risk checks including exposure limits and counterparty validation. 4. Establish customer suitability assessment procedures for crypto trading accounts. 5. Implement best execution analysis and documentation. 6. Configure comprehensive transaction reporting to OCC and other regulators.",
    testingProcedure:
      "Review board approval and program documentation. Test real-time order matching system for zero net exposure verification. Validate pre-trade risk checks and best execution compliance.",
    evidenceRequired: [
      "Board approval for riskless principal program",
      "Real-time order matching system documentation",
      "Zero net exposure verification reports",
      "Pre-trade risk check configurations",
      "Customer suitability assessment records",
      "Best execution analysis reports",
      "SAR filing procedures for suspicious trading patterns",
      "Transaction reporting to OCC",
    ],
  },
  {
    id: "occ-il-022",
    name: "BSA/AML Compliance for Riskless Principal Cryptocurrency Transactions",
    description:
      "BSA/AML compliance requirements specific to riskless principal cryptocurrency transactions under IL 1188. Banks must implement enhanced transaction monitoring for crypto trading activity, file Suspicious Activity Reports (SARs) for unusual trading patterns, maintain customer identification and verification for crypto trading accounts, and comply with FinCEN travel rule requirements for crypto transactions exceeding $3,000.",
    category: "organizational",
    priority: "critical",
    framework: "OCC Interpretive Letters",
    domain: "IL 1188 - Riskless Principal Crypto Transactions",
    implementationGuidance:
      "1. Configure enhanced transaction monitoring rules specific to crypto trading patterns. 2. Establish SAR filing procedures for crypto-related suspicious activity including unusual trading patterns. 3. Implement customer identification and verification procedures for crypto trading accounts. 4. Configure FinCEN travel rule compliance for crypto transactions exceeding $3,000. 5. Develop and deliver BSA/AML training specific to crypto trading scenarios. 6. Schedule independent testing of crypto AML controls.",
    testingProcedure:
      "Review enhanced transaction monitoring rules and SAR filing records for crypto trading. Verify customer identification procedures and travel rule compliance documentation.",
    evidenceRequired: [
      "Enhanced transaction monitoring rules for crypto trading",
      "SAR filing records for crypto-related suspicious activity",
      "Customer identification procedures for crypto trading",
      "Travel rule compliance documentation",
      "Training records for BSA/AML crypto-specific scenarios",
      "Independent testing of crypto AML controls",
    ],
  },
  {
    id: "occ-il-023",
    name: "Market Conduct and Consumer Protection for Riskless Principal Crypto Trading",
    description:
      "Market conduct and consumer protection requirements for banks engaging in riskless principal cryptocurrency transactions under IL 1188. Banks must provide clear disclosures about crypto trading risks, implement fair pricing practices, maintain order handling procedures that prevent front-running or manipulation, and ensure compliance with UDAP/UDAAP requirements in crypto trading contexts.",
    category: "organizational",
    priority: "high",
    framework: "OCC Interpretive Letters",
    domain: "IL 1188 - Riskless Principal Crypto Transactions",
    implementationGuidance:
      "1. Develop customer disclosure documents clearly communicating crypto trading risks. 2. Document pricing methodology ensuring fair and transparent pricing practices. 3. Implement order handling procedures with controls preventing front-running or manipulation. 4. Deploy anti-manipulation controls for crypto trading operations. 5. Conduct UDAP/UDAAP compliance assessment specific to crypto trading activities. 6. Establish customer complaint tracking and resolution procedures for crypto trading.",
    testingProcedure:
      "Review customer disclosure documents and pricing methodology documentation. Verify order handling procedures and anti-manipulation controls. Assess UDAP/UDAAP compliance for crypto trading.",
    evidenceRequired: [
      "Customer disclosure documents for crypto trading",
      "Pricing methodology documentation",
      "Order handling procedures",
      "Anti-manipulation controls",
      "UDAP/UDAAP compliance assessment for crypto trading",
      "Customer complaint tracking for crypto trading",
    ],
  },
  {
    id: "occ-il-024",
    name: "GENIUS Act Stablecoin Issuer Requirements",
    description:
      "The GENIUS Act (July 2025) establishes a federal framework for payment stablecoin issuance. National banks acting as stablecoin issuers must maintain 1:1 reserve backing with high-quality liquid assets (HQLA), obtain OCC approval before issuance, comply with redemption-at-par requirements within one business day, and submit to monthly reserve attestation by independent public accountants. Banks must classify stablecoin liabilities appropriately for capital adequacy calculations.",
    category: "Stablecoin Regulation",
    priority: "critical",
    framework: "GENIUS Act",
    domain: "Stablecoin Issuance & Reserve Management",
    implementationGuidance:
      "1. Obtain OCC non-objection for stablecoin issuance activity. 2. Establish segregated reserve accounts holding only permitted HQLA (US Treasury securities, insured deposits, central bank reserves). 3. Implement real-time reserve tracking and daily reconciliation. 4. Configure automated par-value redemption processing within one business day. 5. Engage independent public accountant for monthly reserve attestations. 6. File quarterly reserve composition reports with OCC.",
    testingProcedure:
      "Review reserve composition for HQLA compliance, test redemption processing within one-business-day SLA, verify monthly attestation reports, test capital adequacy impact calculations.",
    evidenceRequired: [
      "OCC non-objection letter for stablecoin issuance",
      "Reserve account statements showing HQLA composition",
      "Monthly independent reserve attestation reports",
      "Redemption processing time logs",
      "Capital adequacy impact analysis",
      "Quarterly OCC reserve composition filings",
    ],
  },
  {
    id: "occ-il-025",
    name: "GENIUS Act Consumer Protection and Disclosure",
    description:
      "Consumer protection requirements under the GENIUS Act for banks issuing or facilitating payment stablecoins. Banks must provide clear disclosures that stablecoins are not insured by the FDIC, publish real-time reserve composition data, implement complaint resolution procedures specific to stablecoin transactions, and ensure marketing materials do not mislead consumers about the nature or risks of stablecoins.",
    category: "Stablecoin Regulation",
    priority: "high",
    framework: "GENIUS Act",
    domain: "Consumer Protection & Disclosure",
    implementationGuidance:
      "1. Draft and publish FDIC non-insurance disclosure for all stablecoin products. 2. Implement real-time reserve composition dashboard accessible to public. 3. Establish stablecoin-specific complaint handling procedures. 4. Review all marketing materials for compliance with anti-deception requirements. 5. Configure customer notification system for material changes to reserve composition.",
    testingProcedure:
      "Review consumer disclosures for completeness and accuracy, verify real-time reserve data publication, test complaint resolution workflow, audit marketing materials for compliance.",
    evidenceRequired: [
      "FDIC non-insurance disclosures",
      "Public reserve composition dashboard",
      "Complaint handling procedures",
      "Marketing material compliance reviews",
      "Customer notification records",
    ],
  },
  {
    id: "occ-il-026",
    name: "GENIUS Act Interoperability and Technology Standards",
    description:
      "Technology and interoperability requirements under the GENIUS Act. Banks issuing payment stablecoins must comply with interoperability standards set by federal regulators, maintain technology infrastructure capable of supporting cross-chain transfers where applicable, implement blockchain network monitoring, and ensure smart contract security through independent audits.",
    category: "Stablecoin Regulation",
    priority: "medium",
    framework: "GENIUS Act",
    domain: "Technology & Interoperability",
    implementationGuidance:
      "1. Assess compliance with federal interoperability standards. 2. Implement cross-chain bridge monitoring where applicable. 3. Commission independent smart contract security audits. 4. Establish blockchain network health monitoring. 5. Document technology architecture including redundancy and failover capabilities.",
    testingProcedure:
      "Review interoperability compliance documentation, verify smart contract audit results, test blockchain monitoring alerting, assess technology infrastructure resilience.",
    evidenceRequired: [
      "Interoperability compliance assessment",
      "Smart contract audit reports",
      "Blockchain monitoring configuration",
      "Technology architecture documentation",
      "Cross-chain transfer procedures",
    ],
  },
  {
    id: "occ-il-027",
    name: "Enhanced BSA/AML Examination Procedures for Digital Asset Activities",
    description:
      "Updated BSA/AML examination procedures effective February 1, 2026, requiring banks engaged in digital asset activities to implement enhanced transaction monitoring capabilities including real-time blockchain analytics, automated pattern detection for DeFi protocol interactions, cross-chain transaction tracking, and enhanced beneficial ownership verification for crypto wallet holders. Examiners will specifically evaluate the adequacy of blockchain analytics tools and their coverage across all supported networks.",
    category: "BSA/AML Compliance",
    priority: "critical",
    framework: "BSA/AML Manual 2026",
    domain: "Transaction Monitoring & Analytics",
    implementationGuidance:
      "1. Upgrade blockchain analytics platform to cover all supported networks. 2. Configure DeFi protocol interaction detection rules. 3. Implement cross-chain transaction tracking capabilities. 4. Enhance beneficial ownership verification for high-risk crypto wallets. 5. Document analytics tool coverage and gap analysis. 6. Train compliance staff on new examination procedures.",
    testingProcedure:
      "Test blockchain analytics coverage across all supported networks, verify DeFi interaction detection rules, validate cross-chain tracking capabilities, assess beneficial ownership verification procedures, review staff training records.",
    evidenceRequired: [
      "Blockchain analytics platform documentation",
      "Network coverage gap analysis",
      "DeFi interaction monitoring rules",
      "Cross-chain tracking capabilities",
      "Beneficial ownership verification procedures",
      "Staff training records on 2026 procedures",
    ],
  },
  {
    id: "occ-il-028",
    name: "BSA/AML Risk Assessment for Crypto-Specific Money Laundering Typologies",
    description:
      "Banks must conduct risk assessments addressing crypto-specific money laundering typologies identified in the 2026 BSA/AML examination manual update. This includes peel chain analysis, mixer/tumbler detection, privacy coin interaction monitoring, NFT-based money laundering schemes, flash loan exploitation for AML evasion, and DeFi protocol abuse patterns. Risk assessments must be updated at least annually and following significant changes in digital asset product offerings.",
    category: "BSA/AML Compliance",
    priority: "critical",
    framework: "BSA/AML Manual 2026",
    domain: "Risk Assessment & Typologies",
    implementationGuidance:
      "1. Update ML/TF risk assessment to include all crypto-specific typologies. 2. Configure detection rules for peel chains, mixers/tumblers, and privacy coins. 3. Implement NFT transaction monitoring for money laundering patterns. 4. Establish flash loan and DeFi protocol abuse detection. 5. Document risk-based approach for each digital asset product. 6. Schedule annual risk assessment updates with quarterly interim reviews.",
    testingProcedure:
      "Review risk assessment coverage of crypto typologies, test detection rule effectiveness with scenario testing, verify NFT monitoring capabilities, assess DeFi abuse detection accuracy.",
    evidenceRequired: [
      "Crypto-specific ML/TF risk assessment",
      "Detection rule configurations for crypto typologies",
      "Scenario testing results",
      "NFT monitoring documentation",
      "DeFi abuse detection procedures",
      "Annual risk assessment update records",
    ],
  },
];

// ============================================
// 12 CFR PART 9 - FIDUCIARY & CUSTODY
// National Bank Trust & Fiduciary Activities - 18 Controls
// ============================================

export const CFR_PART_9_CONTROLS: ComplianceControl[] = [
  {
    id: "occ-cfr9-001",
    name: "Trust Powers Authorization",
    description:
      "Obtain and maintain OCC authorization to exercise trust powers under 12 CFR 9.3 before conducting fiduciary activities including digital asset custody under trust authority",
    category: "legal",
    priority: "critical",
    framework: "12 CFR Part 9",
    domain: "Trust Powers & Authority",
    implementationGuidance:
      "1. File application for trust powers with OCC per 12 CFR 9.3. 2. Demonstrate adequate capital, management expertise, and operational readiness. 3. Obtain OCC conditional or full approval before commencing activities. 4. Establish trust department organizational structure with qualified personnel. 5. Adopt trust department policies and procedures approved by board of directors. 6. Notify OCC of any material changes to trust powers or operations.",
    testingProcedure:
      "Verify OCC trust powers authorization documentation and current status. Review trust department organizational structure and board-approved policies.",
    evidenceRequired: [
      "OCC trust powers authorization letter",
      "Trust powers application filing",
      "Board resolution establishing trust department",
      "Trust department organizational chart",
      "Trust policy and procedure manual",
    ],
  },
  {
    id: "occ-cfr9-002",
    name: "Fiduciary Account Acceptance",
    description:
      "Implement pre-acceptance review procedures for all fiduciary accounts per 12 CFR 9.6 ensuring the bank can properly administer each account before acceptance",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Fiduciary Account Administration",
    implementationGuidance:
      "1. Establish pre-acceptance review committee or designated officers. 2. Evaluate whether the bank has adequate expertise to administer the account. 3. Review governing instrument terms for conflicts or impracticable provisions. 4. Assess fee adequacy relative to administration requirements. 5. Evaluate potential conflicts of interest. 6. Document acceptance decision with rationale and any conditions.",
    testingProcedure:
      "Review pre-acceptance documentation for recently accepted accounts. Verify committee review process and conflict evaluation procedures.",
    evidenceRequired: [
      "Pre-acceptance review procedures",
      "Account acceptance committee minutes",
      "Acceptance evaluation checklists",
      "Conflict of interest assessments",
      "Acceptance decision documentation",
    ],
  },
  {
    id: "occ-cfr9-003",
    name: "Investment Discretion Standards",
    description:
      "Exercise investment discretion in fiduciary accounts in accordance with applicable law, governing instrument terms, and prudent investor standards per 12 CFR 9.9",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Investment Management",
    implementationGuidance:
      "1. Establish investment policy statement for each discretionary account. 2. Apply Prudent Investor Rule standards considering risk, return, diversification, and liquidity. 3. Document investment decisions with supporting rationale. 4. Review investment performance against benchmarks and objectives. 5. Consider applicable state prudent investor statutes. 6. Implement investment review committee oversight for material decisions.",
    testingProcedure:
      "Review investment policy statements and sample investment decisions for prudent investor compliance. Verify performance monitoring and committee oversight.",
    evidenceRequired: [
      "Investment policy statements",
      "Investment decision documentation",
      "Performance review reports",
      "Investment committee meeting minutes",
      "Prudent investor compliance assessments",
    ],
  },
  {
    id: "occ-cfr9-004",
    name: "Fiduciary Account Administration",
    description:
      "Administer fiduciary accounts in accordance with the terms of the governing instrument and applicable law per 12 CFR 9.9(a)",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Fiduciary Account Administration",
    implementationGuidance:
      "1. Maintain current copies of all governing instruments (trusts, wills, agency agreements). 2. Implement tickler systems for discretionary and mandatory distributions. 3. Monitor account administration requirements and deadlines. 4. Process income and principal distributions per governing instrument terms. 5. File tax returns and required regulatory reports for fiduciary accounts. 6. Conduct periodic account reviews (at minimum annually) per 12 CFR 9.9(b).",
    testingProcedure:
      "Review account administration files for compliance with governing instrument terms. Verify periodic account review completion and distribution accuracy.",
    evidenceRequired: [
      "Governing instrument files",
      "Account review records",
      "Distribution processing documentation",
      "Tax filing records",
      "Tickler system reports",
    ],
  },
  {
    id: "occ-cfr9-005",
    name: "Self-Dealing Prohibition",
    description:
      "Prevent self-dealing and conflicts of interest in fiduciary activities ensuring the bank does not use fiduciary assets for its own benefit per 12 CFR 9.12",
    category: "organizational",
    priority: "critical",
    framework: "12 CFR Part 9",
    domain: "Conflicts of Interest",
    implementationGuidance:
      "1. Establish policy prohibiting self-dealing per 12 CFR 9.12 requirements. 2. Implement controls preventing purchase of bank assets by fiduciary accounts. 3. Prohibit lending of fiduciary funds to the bank or its affiliates (except as permitted). 4. Monitor affiliated transactions for prohibited self-dealing. 5. Disclose and obtain required consent for permissible affiliated transactions. 6. Conduct periodic compliance testing for self-dealing violations.",
    testingProcedure:
      "Review self-dealing controls and test affiliated transaction monitoring. Sample fiduciary transactions to verify no prohibited self-dealing occurred.",
    evidenceRequired: [
      "Self-dealing prohibition policy",
      "Affiliated transaction monitoring reports",
      "Transaction sampling results",
      "Consent documentation for permitted transactions",
      "Compliance testing records",
    ],
  },
  {
    id: "occ-cfr9-006",
    name: "Custody of Fiduciary Assets",
    description:
      "Maintain adequate custody and safekeeping of all fiduciary assets including digital assets held under trust powers per 12 CFR 9.13",
    category: "technical",
    priority: "critical",
    framework: "12 CFR Part 9",
    domain: "Custody Operations",
    implementationGuidance:
      "1. Segregate fiduciary assets from bank proprietary assets per 12 CFR 9.13(a). 2. Maintain adequate records identifying each fiduciary account's assets. 3. Implement physical and logical access controls for custodied assets. 4. For digital assets: implement institutional-grade key management and multi-signature wallets. 5. Conduct periodic asset verification and reconciliation. 6. Deposit fiduciary funds in interest-bearing accounts unless governing instrument directs otherwise.",
    testingProcedure:
      "Verify asset segregation controls and review custody records for completeness. Test digital asset custody controls including key management and access restrictions.",
    evidenceRequired: [
      "Asset segregation documentation",
      "Custody records by account",
      "Access control configurations",
      "Digital asset key management documentation",
      "Reconciliation and verification reports",
    ],
  },
  {
    id: "occ-cfr9-007",
    name: "Fiduciary Recordkeeping Requirements",
    description:
      "Maintain adequate records of all fiduciary activities sufficient to demonstrate compliance with governing instruments, applicable law, and regulatory requirements per 12 CFR 9.8",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Audit & Examination",
    implementationGuidance:
      "1. Establish recordkeeping standards for all fiduciary account types. 2. Maintain records of all fiduciary transactions, decisions, and communications. 3. Preserve governing instruments and amendments throughout account existence. 4. Implement document retention schedule meeting regulatory minimums. 5. Ensure records are accessible for OCC examination. 6. Implement backup and disaster recovery for fiduciary records systems.",
    testingProcedure:
      "Review fiduciary recordkeeping systems and verify compliance with 12 CFR 9.8. Test records accessibility and completeness through sampling.",
    evidenceRequired: [
      "Recordkeeping standards document",
      "Document retention schedule",
      "Records system backup procedures",
      "Sample fiduciary account records",
      "OCC examination preparation records",
    ],
  },
  {
    id: "occ-cfr9-008",
    name: "Annual Audit of Fiduciary Activities",
    description:
      "Conduct annual audit of fiduciary activities by internal auditors, external auditors, or other qualified personnel per 12 CFR 9.9(c)",
    category: "organizational",
    priority: "critical",
    framework: "12 CFR Part 9",
    domain: "Audit & Examination",
    implementationGuidance:
      "1. Engage qualified auditors (internal or external) for annual fiduciary audit. 2. Define audit scope covering all fiduciary activities and account types. 3. Test compliance with governing instruments, policies, and applicable law. 4. Review asset custody and safekeeping procedures. 5. Evaluate investment management processes and performance. 6. Report audit findings to board of directors and senior management.",
    testingProcedure:
      "Review annual fiduciary audit reports and verify audit scope adequacy. Confirm board receipt and discussion of audit findings and remediation actions.",
    evidenceRequired: [
      "Annual fiduciary audit report",
      "Audit scope and methodology documentation",
      "Board review of audit findings",
      "Remediation action plans",
      "Auditor qualifications documentation",
    ],
  },
  {
    id: "occ-cfr9-009",
    name: "Fiduciary Activity Reports",
    description:
      "Prepare and submit required fiduciary activity reports to the OCC and Federal Financial Institutions Examination Council (FFIEC) as required",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Audit & Examination",
    implementationGuidance:
      "1. Prepare FFIEC 006 Trust Department Report annually. 2. Submit fiduciary activity data as part of Call Report Schedule RC-T. 3. Report material fiduciary events to OCC Supervisory Office. 4. Maintain fiduciary activity metrics for internal management reporting. 5. Implement data quality controls for regulatory report accuracy. 6. Retain copies of all submitted regulatory reports.",
    testingProcedure:
      "Review FFIEC 006 and Call Report Schedule RC-T submissions for accuracy and timeliness. Verify data quality controls and report retention.",
    evidenceRequired: [
      "FFIEC 006 Trust Department Report",
      "Call Report Schedule RC-T filings",
      "Material event notifications to OCC",
      "Data quality control procedures",
      "Report retention records",
    ],
  },
  {
    id: "occ-cfr9-010",
    name: "Pre-Acceptance Review",
    description:
      "Conduct thorough pre-acceptance review evaluating the bank's ability to administer fiduciary accounts including specialized digital asset custody requirements",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Fiduciary Account Administration",
    implementationGuidance:
      "1. Evaluate complexity of account relative to bank capabilities. 2. Assess technology requirements for administering digital asset accounts. 3. Review fee schedule adequacy for specialized custody services. 4. Identify regulatory and compliance requirements specific to account assets. 5. Evaluate reputational risk and alignment with bank's risk appetite. 6. Obtain appropriate management approval based on account risk level.",
    testingProcedure:
      "Review pre-acceptance evaluation documentation for recently accepted accounts. Verify management approval levels and risk assessment completeness.",
    evidenceRequired: [
      "Pre-acceptance evaluation forms",
      "Capability assessment documentation",
      "Fee schedule analysis",
      "Risk assessment records",
      "Management approval documentation",
    ],
  },
  {
    id: "occ-cfr9-011",
    name: "Successor Fiduciary Duties",
    description:
      "Manage successor fiduciary responsibilities when assuming existing fiduciary positions including review of predecessor activities and asset verification",
    category: "organizational",
    priority: "medium",
    framework: "12 CFR Part 9",
    domain: "Fiduciary Account Administration",
    implementationGuidance:
      "1. Review predecessor fiduciary's account administration history. 2. Verify all assets being transferred to bank custody. 3. Assess pending litigation or claims related to predecessor activities. 4. Review and update investment strategy for transferred accounts. 5. Communicate transition to beneficiaries and other interested parties. 6. Document pre-existing conditions and any limitations on liability for predecessor actions.",
    testingProcedure:
      "Review successor fiduciary assumption documentation and asset verification records. Verify beneficiary notification and pre-existing condition documentation.",
    evidenceRequired: [
      "Predecessor activity review records",
      "Asset verification documentation",
      "Pending litigation assessment",
      "Beneficiary notification records",
      "Pre-existing condition documentation",
    ],
  },
  {
    id: "occ-cfr9-012",
    name: "Co-Fiduciary Responsibilities",
    description:
      "Define and manage co-fiduciary relationships ensuring clear allocation of responsibilities and appropriate oversight of co-fiduciary activities",
    category: "organizational",
    priority: "medium",
    framework: "12 CFR Part 9",
    domain: "Fiduciary Account Administration",
    implementationGuidance:
      "1. Define co-fiduciary roles and responsibilities in written agreement. 2. Establish communication protocols between co-fiduciaries. 3. Implement oversight procedures for co-fiduciary performance. 4. Monitor co-fiduciary compliance with governing instrument terms. 5. Define dispute resolution mechanisms for co-fiduciary disagreements. 6. Document all co-fiduciary decisions and joint actions.",
    testingProcedure:
      "Review co-fiduciary agreements and verify clarity of responsibility allocation. Test communication and oversight procedures between co-fiduciaries.",
    evidenceRequired: [
      "Co-fiduciary agreements",
      "Responsibility allocation documentation",
      "Communication protocol records",
      "Oversight monitoring reports",
      "Joint decision documentation",
    ],
  },
  {
    id: "occ-cfr9-013",
    name: "Compensation Disclosure",
    description:
      "Disclose all fiduciary compensation arrangements to clients and ensure fees are reasonable and in accordance with applicable law and governing instruments",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Conflicts of Interest",
    implementationGuidance:
      "1. Maintain published fee schedules for all fiduciary services. 2. Disclose fee arrangements in writing before account acceptance. 3. Ensure fees are reasonable relative to services provided and market rates. 4. Disclose all forms of compensation including soft dollar arrangements. 5. Obtain required consent for fee changes. 6. Provide periodic fee statements to account beneficiaries.",
    testingProcedure:
      "Review fee disclosure practices and verify reasonableness of charges. Test that fee schedules are provided to clients prior to account acceptance.",
    evidenceRequired: [
      "Published fee schedules",
      "Fee disclosure documentation",
      "Fee reasonableness analysis",
      "Client consent records for fee changes",
      "Periodic fee statements",
    ],
  },
  {
    id: "occ-cfr9-014",
    name: "Termination Procedures",
    description:
      "Implement orderly termination procedures for fiduciary accounts including asset distribution, final accounting, and regulatory notification requirements",
    category: "organizational",
    priority: "medium",
    framework: "12 CFR Part 9",
    domain: "Fiduciary Account Administration",
    implementationGuidance:
      "1. Establish account termination procedures for voluntary and involuntary terminations. 2. Prepare final accounting for terminated accounts. 3. Distribute remaining assets per governing instrument or court order. 4. Obtain receipts and releases from beneficiaries. 5. File final tax returns for terminated accounts. 6. Retain terminated account records per document retention schedule.",
    testingProcedure:
      "Review terminated account files for completeness of termination procedures. Verify final accounting, asset distribution, and beneficiary releases.",
    evidenceRequired: [
      "Termination procedure documentation",
      "Final accounting statements",
      "Asset distribution records",
      "Beneficiary receipts and releases",
      "Final tax return filings",
    ],
  },
  {
    id: "occ-cfr9-015",
    name: "Collective Investment Fund Compliance",
    description:
      "Manage collective investment funds (CIFs) in compliance with 12 CFR 9.18 requirements including plan documents, valuations, and participant disclosures",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Investment Management",
    implementationGuidance:
      "1. Establish CIF plan documents specifying investment objectives, valuation, and admission/withdrawal. 2. Conduct at least quarterly CIF fund valuations using approved methodology. 3. Provide annual financial reports to CIF participants per 12 CFR 9.18(b)(6). 4. Limit CIF investments to fiduciary accounts administered by the bank. 5. Maintain detailed CIF transaction records and participant ledgers. 6. Comply with CIF advertising and disclosure restrictions.",
    testingProcedure:
      "Review CIF plan documents and verify compliance with 12 CFR 9.18. Test valuation procedures and verify annual reporting to participants.",
    evidenceRequired: [
      "CIF plan documents",
      "Quarterly valuation records",
      "Annual CIF financial reports",
      "Participant eligibility documentation",
      "CIF transaction ledgers",
    ],
  },
  {
    id: "occ-cfr9-016",
    name: "Delegation of Fiduciary Duties",
    description:
      "Manage delegation of fiduciary investment management or custody functions to third parties with appropriate oversight per 12 CFR 9.9(a) and Uniform Prudent Investor Act",
    category: "organizational",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Investment Management",
    implementationGuidance:
      "1. Evaluate whether delegation is appropriate under governing instrument and applicable law. 2. Select delegates using prudent selection criteria and due diligence. 3. Define scope of delegation clearly in written agreements. 4. Implement ongoing monitoring of delegate performance. 5. Retain oversight responsibility and ability to terminate delegation. 6. Document delegation rationale and ongoing supervision activities.",
    testingProcedure:
      "Review delegation arrangements and verify prudent selection process. Test ongoing monitoring activities and performance evaluation of delegates.",
    evidenceRequired: [
      "Delegation policy and procedures",
      "Delegate selection due diligence",
      "Delegation agreements",
      "Ongoing monitoring records",
      "Performance evaluation reports",
    ],
  },
  {
    id: "occ-cfr9-017",
    name: "Multi-State Fiduciary Activities",
    description:
      "Manage fiduciary activities conducted across multiple states ensuring compliance with applicable state trust laws and OCC preemption provisions",
    category: "legal",
    priority: "medium",
    framework: "12 CFR Part 9",
    domain: "Trust Powers & Authority",
    implementationGuidance:
      "1. Map fiduciary activities to applicable state jurisdictions. 2. Identify state law requirements for trust activities (Uniform Trust Code adoption). 3. Apply OCC preemption analysis for conflicting state requirements. 4. Register or file notices in states requiring trust company registration. 5. Monitor changes in state trust law affecting bank fiduciary activities. 6. Maintain state-by-state compliance matrix for fiduciary operations.",
    testingProcedure:
      "Review multi-state compliance matrix and verify state registration requirements. Test OCC preemption analysis documentation for conflicting state laws.",
    evidenceRequired: [
      "Multi-state compliance matrix",
      "State registration/notification filings",
      "OCC preemption analysis documentation",
      "State trust law monitoring records",
      "State-by-state operating procedures",
    ],
  },
  {
    id: "occ-cfr9-018",
    name: "Digital Asset Custody Under Trust Powers",
    description:
      "Establish procedures for custodying digital assets under fiduciary trust powers ensuring compliance with both 12 CFR Part 9 and digital asset-specific requirements",
    category: "technical",
    priority: "high",
    framework: "12 CFR Part 9",
    domain: "Custody Operations",
    implementationGuidance:
      "1. Define digital asset types eligible for custody under trust powers. 2. Implement institutional-grade custody infrastructure (HSMs, multi-sig, MPC). 3. Establish digital asset valuation procedures using reliable pricing sources. 4. Define custody procedures for hard forks, airdrops, and protocol changes. 5. Implement blockchain-specific recordkeeping (transaction hashes, wallet addresses). 6. Address unique risks including key loss, protocol vulnerabilities, and irreversibility.",
    testingProcedure:
      "Review digital asset custody procedures and verify alignment with 12 CFR Part 9. Test custody infrastructure security and valuation methodology.",
    evidenceRequired: [
      "Digital asset custody policy",
      "Custody infrastructure security assessment",
      "Valuation methodology documentation",
      "Hard fork/airdrop procedures",
      "Blockchain transaction records",
    ],
  },
];

// ============================================
// OCC CUSTODY HANDBOOK
// Custody Services Operations & Controls - 18 Controls
// ============================================

export const OCC_CUSTODY_HANDBOOK_CONTROLS: ComplianceControl[] = [
  {
    id: "occ-custody-001",
    name: "Physical and Logical Asset Safeguarding",
    description:
      "Implement comprehensive physical and logical safeguarding controls for all custodied assets per OCC Custody Services Handbook ensuring protection against theft, loss, and unauthorized access",
    category: "technical",
    priority: "critical",
    framework: "OCC Custody Handbook",
    domain: "Asset Safeguarding",
    implementationGuidance:
      "1. Implement multi-layered physical security for vault and data center facilities. 2. Deploy logical access controls with role-based permissions and multi-factor authentication. 3. Maintain real-time monitoring and surveillance of custody operations areas. 4. Implement dual-control and separation of duties for asset movements. 5. Conduct periodic access reviews and recertification. 6. Establish intrusion detection systems with 24/7 monitoring and response.",
    testingProcedure:
      "Inspect physical security measures and review logical access control configurations. Test dual-control procedures and verify access review completion and timeliness.",
    evidenceRequired: [
      "Physical security assessment report",
      "Logical access control matrix",
      "Surveillance monitoring records",
      "Access recertification records",
      "Intrusion detection system logs",
    ],
  },
  {
    id: "occ-custody-002",
    name: "Segregation of Client Assets",
    description:
      "Maintain strict segregation of client assets from bank proprietary assets and between individual client accounts per OCC custody requirements",
    category: "organizational",
    priority: "critical",
    framework: "OCC Custody Handbook",
    domain: "Asset Safeguarding",
    implementationGuidance:
      "1. Establish omnibus and segregated account structures per client requirements. 2. Implement system controls preventing commingling of client and proprietary assets. 3. Maintain sub-ledger accounting identifying each client's beneficial ownership. 4. Conduct daily reconciliation of client positions against depository records. 5. Ensure bankruptcy-remote structures for client assets. 6. Provide clients with periodic statements of their segregated holdings.",
    testingProcedure:
      "Review account structures and verify segregation controls. Test reconciliation procedures and verify client position accuracy against depository records.",
    evidenceRequired: [
      "Account structure documentation",
      "Segregation control configurations",
      "Sub-ledger accounting records",
      "Daily reconciliation reports",
      "Client position statements",
    ],
  },
  {
    id: "occ-custody-003",
    name: "Trade Settlement Procedures",
    description:
      "Implement trade settlement procedures ensuring timely and accurate settlement of client transactions across all asset types including digital assets",
    category: "technical",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Settlement & Processing",
    implementationGuidance:
      "1. Establish settlement workflows for each asset type (equities, fixed income, digital assets). 2. Implement straight-through processing (STP) where possible to reduce operational risk. 3. Monitor and manage settlement risk including delivery-versus-payment (DVP). 4. Track and manage settlement failures with defined escalation procedures. 5. Comply with T+1 settlement requirements for US securities. 6. Implement pre-settlement matching and confirmation procedures.",
    testingProcedure:
      "Review settlement procedures and verify STP rates across asset types. Test settlement failure management and escalation procedures.",
    evidenceRequired: [
      "Settlement procedure documentation by asset type",
      "STP rate reports",
      "Settlement failure tracking records",
      "DVP implementation documentation",
      "Pre-settlement matching reports",
    ],
  },
  {
    id: "occ-custody-004",
    name: "Corporate Actions Processing",
    description:
      "Process corporate actions accurately and timely including dividends, splits, mergers, tender offers, and blockchain protocol events for digital assets",
    category: "technical",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Settlement & Processing",
    implementationGuidance:
      "1. Establish corporate action notification capture from multiple data sources. 2. Implement event classification and client notification procedures. 3. Process mandatory events (dividends, splits) automatically. 4. Manage voluntary events (tender offers, conversions) with client instruction tracking. 5. For digital assets: process hard forks, airdrops, and staking rewards per client instructions. 6. Reconcile corporate action processing against expected outcomes.",
    testingProcedure:
      "Review corporate action processing accuracy and timeliness. Test digital asset protocol event handling and client notification procedures.",
    evidenceRequired: [
      "Corporate action processing procedures",
      "Event notification records",
      "Processing accuracy reports",
      "Client instruction documentation",
      "Reconciliation records for corporate actions",
    ],
  },
  {
    id: "occ-custody-005",
    name: "Income Collection",
    description:
      "Ensure accurate and timely collection of income from custodied assets including interest, dividends, and staking/yield income from digital assets",
    category: "technical",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Settlement & Processing",
    implementationGuidance:
      "1. Establish income collection procedures for all asset types. 2. Implement automated income tracking against expected payment schedules. 3. Investigate and claim uncollected income within defined timeframes. 4. Track tax withholding and reclaim eligibility for cross-border income. 5. For digital assets: track and collect staking rewards and yield distributions. 6. Provide income reports to clients for tax reporting purposes.",
    testingProcedure:
      "Review income collection accuracy and timeliness against expected payments. Verify uncollected income investigation procedures and tax withholding accuracy.",
    evidenceRequired: [
      "Income collection procedures",
      "Expected vs. actual income reports",
      "Uncollected income investigation records",
      "Tax withholding documentation",
      "Client income reports",
    ],
  },
  {
    id: "occ-custody-006",
    name: "Proxy Voting",
    description:
      "Manage proxy voting for custodied securities in accordance with client instructions and applicable ERISA or fiduciary voting requirements",
    category: "organizational",
    priority: "medium",
    framework: "OCC Custody Handbook",
    domain: "Settlement & Processing",
    implementationGuidance:
      "1. Establish proxy voting policy distinguishing fiduciary from directed accounts. 2. Implement proxy notification distribution to clients. 3. Process client voting instructions accurately and timely. 4. For discretionary accounts, establish voting guidelines aligned with fiduciary duties. 5. Maintain voting records per SEC Rule 204-2 requirements. 6. For digital asset governance: manage on-chain voting and protocol governance participation.",
    testingProcedure:
      "Review proxy voting procedures and verify instruction processing accuracy. Test voting record retention and fiduciary voting guideline compliance.",
    evidenceRequired: [
      "Proxy voting policy",
      "Client notification records",
      "Voting instruction processing records",
      "Voting guidelines for discretionary accounts",
      "Voting record retention per Rule 204-2",
    ],
  },
  {
    id: "occ-custody-007",
    name: "Reconciliation Procedures",
    description:
      "Conduct comprehensive reconciliation of all custodied assets at multiple levels (internal, depository, client) per OCC examination expectations",
    category: "technical",
    priority: "critical",
    framework: "OCC Custody Handbook",
    domain: "Reconciliation",
    implementationGuidance:
      "1. Perform daily position reconciliation between internal records and depository statements. 2. Conduct cash reconciliation for all custody accounts daily. 3. Reconcile client statements against internal sub-ledger records. 4. For digital assets: reconcile on-chain balances with internal records. 5. Investigate and resolve reconciliation breaks within defined SLAs. 6. Escalate unresolved breaks per severity-based escalation procedures.",
    testingProcedure:
      "Review reconciliation procedures and verify daily completion. Test break investigation and resolution processes and evaluate aging of open breaks.",
    evidenceRequired: [
      "Reconciliation procedures documentation",
      "Daily reconciliation completion records",
      "Break investigation and resolution logs",
      "Aged break reports",
      "Escalation procedure records",
    ],
  },
  {
    id: "occ-custody-008",
    name: "Exception and Fail Management",
    description:
      "Manage and resolve custody exceptions and settlement failures through structured tracking, escalation, and resolution procedures",
    category: "organizational",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Exception Management",
    implementationGuidance:
      "1. Define exception types and severity classification scheme. 2. Implement exception tracking system with aging and escalation triggers. 3. Establish SLAs for exception resolution by severity. 4. Monitor fail rates and trends for root cause analysis. 5. Report exception metrics to management weekly. 6. Implement preventive measures based on exception trend analysis.",
    testingProcedure:
      "Review exception management system and verify SLA adherence. Analyze fail trends and assess effectiveness of preventive measures.",
    evidenceRequired: [
      "Exception classification scheme",
      "Exception tracking system records",
      "SLA performance reports",
      "Fail rate trend analysis",
      "Management exception reports",
    ],
  },
  {
    id: "occ-custody-009",
    name: "Subcustodian Selection and Monitoring",
    description:
      "Select, appoint, and continuously monitor subcustodians used for safekeeping client assets in accordance with OCC custody risk management expectations",
    category: "organizational",
    priority: "critical",
    framework: "OCC Custody Handbook",
    domain: "Subcustodian Oversight",
    implementationGuidance:
      "1. Establish subcustodian selection criteria including financial strength, operational capability, and regulatory status. 2. Conduct comprehensive due diligence before appointment. 3. Execute subcustodian agreements with required contractual protections. 4. Implement ongoing monitoring including financial condition and operational performance. 5. Review subcustodian SOC 1 and SOC 2 reports annually. 6. Maintain subcustodian risk register and contingency plans for each relationship.",
    testingProcedure:
      "Review subcustodian due diligence files and contractual agreements. Verify ongoing monitoring activities and SOC report review procedures.",
    evidenceRequired: [
      "Subcustodian selection criteria documentation",
      "Due diligence packages",
      "Subcustodian agreements",
      "Ongoing monitoring records",
      "SOC report reviews",
    ],
  },
  {
    id: "occ-custody-010",
    name: "SOC Report Review",
    description:
      "Obtain and review Service Organization Control (SOC) reports from subcustodians, depositories, and critical service providers supporting custody operations",
    category: "organizational",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Subcustodian Oversight",
    implementationGuidance:
      "1. Identify all service organizations requiring SOC report coverage. 2. Obtain SOC 1 Type II reports for financially significant service providers. 3. Review SOC 2 Type II reports for service providers handling sensitive data. 4. Evaluate qualified opinions, exceptions, and complementary user entity controls (CUECs). 5. Implement CUECs identified in SOC reports. 6. Escalate significant findings or qualified opinions to management and audit committee.",
    testingProcedure:
      "Verify SOC report collection and review completion for all required service providers. Evaluate CUEC implementation and management response to qualified opinions.",
    evidenceRequired: [
      "SOC report inventory and collection records",
      "SOC report review documentation",
      "CUEC implementation evidence",
      "Exception and qualification analysis",
      "Management escalation records",
    ],
  },
  {
    id: "occ-custody-011",
    name: "Client Reporting Accuracy",
    description:
      "Ensure accuracy and timeliness of all client custody reports including position statements, transaction confirmations, and performance reports",
    category: "organizational",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Establish client reporting standards and delivery schedules. 2. Implement automated report generation with data validation controls. 3. Reconcile report data against source systems before distribution. 4. Provide multiple delivery channels (portal, email, physical) per client preference. 5. Track client report delivery confirmation and acknowledgment. 6. Implement client report error correction and reissuance procedures.",
    testingProcedure:
      "Review client report accuracy by comparing report data to source records. Verify delivery timeliness and error correction procedures.",
    evidenceRequired: [
      "Client reporting standards",
      "Data validation control documentation",
      "Report accuracy verification records",
      "Delivery confirmation logs",
      "Error correction records",
    ],
  },
  {
    id: "occ-custody-012",
    name: "Regulatory Reporting for Custody",
    description:
      "Prepare and submit required regulatory reports related to custody activities including Call Report Schedule RC-T and other applicable filings",
    category: "organizational",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Identify all regulatory reporting obligations for custody activities. 2. Implement data aggregation procedures for regulatory report preparation. 3. Establish quality assurance reviews before regulatory report submission. 4. Maintain submission records and acknowledgment confirmations. 5. Monitor regulatory reporting requirement changes. 6. Coordinate custody reporting with institution-level regulatory filings.",
    testingProcedure:
      "Review regulatory report submissions for accuracy and timeliness. Verify quality assurance procedures and data aggregation controls.",
    evidenceRequired: [
      "Regulatory reporting obligation inventory",
      "Report submission records",
      "Quality assurance review documentation",
      "Submission acknowledgment records",
      "Reporting requirement change monitoring",
    ],
  },
  {
    id: "occ-custody-013",
    name: "Insurance and Bonding",
    description:
      "Maintain adequate insurance and bonding coverage for custody operations protecting against losses from theft, fraud, errors, and omissions",
    category: "organizational",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Asset Safeguarding",
    implementationGuidance:
      "1. Obtain banker's blanket bond/financial institution bond coverage. 2. Evaluate errors and omissions (E&O) insurance adequacy for custody activities. 3. Assess need for digital asset-specific insurance coverage. 4. Conduct annual insurance adequacy review based on assets under custody. 5. Coordinate coverage with subcustodian insurance requirements. 6. Maintain policy documentation and claim procedures.",
    testingProcedure:
      "Review insurance coverage adequacy relative to assets under custody. Verify policy currency and coverage terms for digital asset custody activities.",
    evidenceRequired: [
      "Insurance policy documentation",
      "Coverage adequacy analysis",
      "Annual insurance review records",
      "Subcustodian insurance verification",
      "Claims procedure documentation",
    ],
  },
  {
    id: "occ-custody-014",
    name: "Business Continuity for Custody Operations",
    description:
      "Maintain business continuity and disaster recovery plans specific to custody operations ensuring continued asset safekeeping and client service during disruptions",
    category: "organizational",
    priority: "critical",
    framework: "OCC Custody Handbook",
    domain: "Asset Safeguarding",
    implementationGuidance:
      "1. Develop BCP/DR plans specific to custody operations and systems. 2. Establish recovery time objectives (RTO) for critical custody functions. 3. Maintain backup custody processing capabilities at alternate sites. 4. Test BCP/DR plans annually with full scenario exercises. 5. Coordinate recovery plans with subcustodians and critical service providers. 6. For digital assets: ensure key material recovery across geographically distributed backup sites.",
    testingProcedure:
      "Review custody BCP/DR plans and verify annual testing completion. Evaluate test results and verify RTO achievement for critical custody functions.",
    evidenceRequired: [
      "Custody BCP/DR plan documentation",
      "RTO definitions for custody functions",
      "Annual BCP/DR test results",
      "Subcustodian coordination records",
      "Digital asset key recovery procedures",
    ],
  },
  {
    id: "occ-custody-015",
    name: "Technology Controls for Custody Systems",
    description:
      "Implement technology controls for custody processing systems ensuring data integrity, availability, and security per OCC technology risk management expectations",
    category: "technical",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Asset Safeguarding",
    implementationGuidance:
      "1. Implement change management procedures for custody system modifications. 2. Conduct security assessments and penetration testing of custody platforms. 3. Deploy data encryption for custody records at rest and in transit. 4. Implement database integrity controls and transaction logging. 5. Establish system monitoring and alerting for custody platform health. 6. Maintain custody system documentation including architecture and data flows.",
    testingProcedure:
      "Review technology control implementations for custody systems. Verify change management compliance and security assessment completion.",
    evidenceRequired: [
      "Change management records",
      "Security assessment reports",
      "Encryption configuration documentation",
      "System monitoring and alerting records",
      "Custody system architecture documentation",
    ],
  },
  {
    id: "occ-custody-016",
    name: "Custody Fee Transparency",
    description:
      "Provide transparent and comprehensive fee disclosure for all custody services ensuring clients understand total cost of custody including ancillary charges",
    category: "organizational",
    priority: "medium",
    framework: "OCC Custody Handbook",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Maintain detailed fee schedules for all custody services. 2. Disclose all fee components including transaction, safekeeping, and ancillary charges. 3. Provide fee estimates to prospective clients before engagement. 4. Deliver periodic fee statements to existing clients. 5. Implement fee change notification procedures with adequate advance notice. 6. Benchmark fees against industry standards and peer institutions.",
    testingProcedure:
      "Review fee disclosure practices and verify transparency of all charge components. Test fee change notification procedures and client communication.",
    evidenceRequired: [
      "Fee schedule documentation",
      "Fee disclosure provided to clients",
      "Fee change notification records",
      "Periodic fee statements",
      "Fee benchmarking analysis",
    ],
  },
  {
    id: "occ-custody-017",
    name: "New Product/Service Approval",
    description:
      "Implement new product/service approval process for custody offerings ensuring adequate risk assessment, control design, and regulatory compliance before launch",
    category: "organizational",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Reporting & Disclosure",
    implementationGuidance:
      "1. Establish new product/service approval committee with cross-functional representation. 2. Require business case including risk assessment and control design. 3. Evaluate legal, compliance, operational, and technology risks. 4. Conduct pilot testing before full production launch. 5. Obtain committee approval documented in meeting minutes. 6. Implement post-launch monitoring to verify risk assumptions.",
    testingProcedure:
      "Review new product approval documentation and verify committee governance. Test risk assessment completeness and post-launch monitoring activities.",
    evidenceRequired: [
      "New product approval policy",
      "Committee meeting minutes",
      "Risk assessment documentation",
      "Pilot testing results",
      "Post-launch monitoring reports",
    ],
  },
  {
    id: "occ-custody-018",
    name: "Custody Risk Measurement",
    description:
      "Implement quantitative and qualitative risk measurement for custody operations including key risk indicators, loss event tracking, and scenario analysis",
    category: "organizational",
    priority: "high",
    framework: "OCC Custody Handbook",
    domain: "Exception Management",
    implementationGuidance:
      "1. Define key risk indicators (KRIs) for custody operations (fail rates, break aging, settlement exceptions). 2. Implement loss event database tracking custody-related operational losses. 3. Conduct scenario analysis for significant custody risk events. 4. Establish risk dashboards for custody management and board reporting. 5. Benchmark risk metrics against industry standards and peer institutions. 6. Integrate custody risk measurement into enterprise risk management framework.",
    testingProcedure:
      "Review KRI definitions and monitoring reports for custody operations. Verify loss event tracking completeness and scenario analysis documentation.",
    evidenceRequired: [
      "KRI definitions and monitoring reports",
      "Loss event database records",
      "Scenario analysis documentation",
      "Risk dashboards",
      "Industry benchmarking analysis",
    ],
  },
];

// ============================================
// OCC HEIGHTENED STANDARDS
// 12 CFR Part 30 Appendix D - Large Bank Risk Governance - 15 Controls
// ============================================

export const OCC_HEIGHTENED_STANDARDS_CONTROLS: ComplianceControl[] = [
  {
    id: "occ-heightened-001",
    name: "Risk Governance Framework Establishment",
    description:
      "Establish a comprehensive risk governance framework meeting OCC Heightened Standards requirements per 12 CFR Part 30 Appendix D for banks with $50B+ in assets or otherwise designated",
    category: "organizational",
    priority: "critical",
    framework: "OCC Heightened Standards",
    domain: "Risk Governance Framework",
    implementationGuidance:
      "1. Develop written risk governance framework approved by the board. 2. Define risk governance roles, responsibilities, and accountability across three lines of defense. 3. Establish risk management policies, procedures, and processes commensurate with risk profile. 4. Ensure framework addresses all material risks including emerging digital asset risks. 5. Conduct annual framework effectiveness assessment. 6. Update framework in response to changes in risk profile, strategy, or regulatory expectations.",
    testingProcedure:
      "Review risk governance framework documentation and verify board approval. Assess framework comprehensiveness against OCC Heightened Standards requirements and evaluate annual effectiveness assessment.",
    evidenceRequired: [
      "Written risk governance framework",
      "Board approval documentation",
      "Roles and responsibilities matrix",
      "Annual effectiveness assessment",
      "Framework update records",
    ],
  },
  {
    id: "occ-heightened-002",
    name: "Board Risk Appetite Statement",
    description:
      "Develop and maintain a board-approved risk appetite statement that defines qualitative and quantitative limits on risk-taking aligned with strategic objectives",
    category: "organizational",
    priority: "critical",
    framework: "OCC Heightened Standards",
    domain: "Board Oversight",
    implementationGuidance:
      "1. Define risk appetite across all material risk categories (credit, market, operational, compliance, strategic). 2. Establish quantitative risk limits and thresholds (e.g., capital ratios, concentration limits). 3. Include qualitative risk appetite statements describing acceptable risk-taking. 4. Ensure risk appetite aligns with strategic plan and capital plan. 5. Cascade risk appetite to business-line risk limits. 6. Review and update risk appetite statement at least annually or upon material changes.",
    testingProcedure:
      "Review risk appetite statement for comprehensiveness and board approval. Verify alignment between risk appetite, strategic plan, and business-line risk limits.",
    evidenceRequired: [
      "Board-approved risk appetite statement",
      "Quantitative risk limits and thresholds",
      "Strategic plan alignment analysis",
      "Business-line risk limit cascading",
      "Annual review documentation",
    ],
  },
  {
    id: "occ-heightened-003",
    name: "Three Lines of Defense Model",
    description:
      "Implement and maintain a three lines of defense model ensuring clear separation between front-line business units, independent risk management, and internal audit",
    category: "organizational",
    priority: "critical",
    framework: "OCC Heightened Standards",
    domain: "Risk Governance Framework",
    implementationGuidance:
      "1. Define first-line responsibilities: business units own and manage risks within approved limits. 2. Establish second-line independent risk management function to oversee and challenge first-line activities. 3. Maintain third-line internal audit providing independent assurance on governance and controls. 4. Ensure organizational independence between lines with separate reporting structures. 5. Define escalation and challenge mechanisms between lines. 6. Conduct annual assessment of three lines model effectiveness.",
    testingProcedure:
      "Review organizational structure for line independence and verify reporting relationships. Assess challenge function effectiveness between first and second lines.",
    evidenceRequired: [
      "Three lines of defense organizational model",
      "First-line risk management responsibilities",
      "Second-line oversight procedures",
      "Third-line audit coverage plan",
      "Annual effectiveness assessment",
    ],
  },
  {
    id: "occ-heightened-004",
    name: "Independent Risk Management Function",
    description:
      "Establish an independent risk management function with adequate authority, stature, and resources per OCC Heightened Standards requirements",
    category: "organizational",
    priority: "critical",
    framework: "OCC Heightened Standards",
    domain: "Independent Risk Management",
    implementationGuidance:
      "1. Establish independent risk management function organizationally separate from front-line units. 2. Ensure IRM has direct access to the board and board risk committee. 3. Provide adequate staffing, budget, and technology resources. 4. Define IRM authority to challenge and escalate front-line risk decisions. 5. Implement enterprise-wide risk identification, measurement, and monitoring. 6. Ensure IRM coverage extends to all material risks including digital asset activities.",
    testingProcedure:
      "Review IRM organizational placement and verify independence from front-line units. Assess resource adequacy and challenge function effectiveness.",
    evidenceRequired: [
      "IRM organizational structure and charter",
      "Board access documentation",
      "Resource and staffing records",
      "Challenge and escalation records",
      "Enterprise risk monitoring reports",
    ],
  },
  {
    id: "occ-heightened-005",
    name: "Stature of Chief Risk Officer",
    description:
      "Appoint a Chief Risk Officer (CRO) with appropriate stature, authority, and direct reporting to the board or board risk committee per Heightened Standards",
    category: "organizational",
    priority: "critical",
    framework: "OCC Heightened Standards",
    domain: "Independent Risk Management",
    implementationGuidance:
      "1. Appoint CRO at executive management level with appropriate title and compensation. 2. Establish CRO direct reporting line to board risk committee. 3. Define CRO authority to approve or veto risk-related decisions. 4. Ensure CRO has unfettered access to all business lines, information, and personnel. 5. Require board involvement in CRO appointment, removal, and compensation decisions. 6. Document CRO role, responsibilities, and authority in formal position description.",
    testingProcedure:
      "Verify CRO appointment, reporting lines, and authority documentation. Review board involvement in CRO governance and assess CRO stature within executive management.",
    evidenceRequired: [
      "CRO appointment documentation",
      "Reporting line to board risk committee",
      "CRO authority and veto documentation",
      "Board involvement in CRO decisions",
      "CRO position description",
    ],
  },
  {
    id: "occ-heightened-006",
    name: "Board Risk Committee",
    description:
      "Establish a board-level risk committee composed of independent directors with adequate risk expertise to oversee enterprise risk management",
    category: "organizational",
    priority: "critical",
    framework: "OCC Heightened Standards",
    domain: "Board Oversight",
    implementationGuidance:
      "1. Establish board risk committee with formal charter defining purpose, authority, and composition. 2. Ensure committee membership includes independent directors with risk management expertise. 3. Conduct committee meetings at least quarterly with CRO attendance. 4. Review and approve risk appetite, risk policies, and material risk decisions. 5. Oversee IRM function effectiveness and resource adequacy. 6. Report committee activities and findings to the full board.",
    testingProcedure:
      "Review risk committee charter and verify director independence and qualifications. Assess meeting frequency, attendance, and quality of committee deliberations through minutes review.",
    evidenceRequired: [
      "Board risk committee charter",
      "Director independence and qualifications",
      "Committee meeting minutes",
      "Risk appetite review records",
      "Committee report to full board",
    ],
  },
  {
    id: "occ-heightened-007",
    name: "Comprehensive Risk Assessment",
    description:
      "Conduct comprehensive enterprise-wide risk assessments covering all material risk categories and emerging risks including digital asset activities",
    category: "organizational",
    priority: "high",
    framework: "OCC Heightened Standards",
    domain: "Risk Governance Framework",
    implementationGuidance:
      "1. Establish enterprise-wide risk assessment methodology covering all material risk categories. 2. Conduct at least annual comprehensive risk assessments with quarterly updates. 3. Include emerging risk identification for new products, markets, and technologies. 4. Assess interconnected risks and concentration exposures. 5. Document risk assessment results with risk ratings and mitigation plans. 6. Present risk assessment to board risk committee and use results to inform capital and strategic planning.",
    testingProcedure:
      "Review risk assessment methodology and verify comprehensiveness of coverage. Evaluate risk identification for emerging risks and assess quality of risk ratings and mitigation plans.",
    evidenceRequired: [
      "Risk assessment methodology document",
      "Annual comprehensive risk assessment",
      "Quarterly risk update reports",
      "Emerging risk identification records",
      "Board risk committee presentation",
    ],
  },
  {
    id: "occ-heightened-008",
    name: "Front-Line Unit Accountability",
    description:
      "Ensure front-line business units are accountable for identifying, measuring, monitoring, and controlling risks within their activities per the three lines of defense model",
    category: "organizational",
    priority: "high",
    framework: "OCC Heightened Standards",
    domain: "Risk Governance Framework",
    implementationGuidance:
      "1. Define front-line risk management responsibilities in business unit charters. 2. Embed risk management KPIs in front-line management performance evaluations. 3. Require front-line units to maintain risk registers and conduct self-assessments. 4. Establish first-line risk reporting to independent risk management. 5. Implement front-line escalation procedures for risk limit breaches. 6. Conduct periodic assessments of front-line risk culture and accountability.",
    testingProcedure:
      "Review front-line risk management responsibilities and verify integration into performance management. Test risk escalation procedures and self-assessment quality.",
    evidenceRequired: [
      "Front-line risk responsibility documentation",
      "Risk KPIs in performance evaluations",
      "Front-line risk registers",
      "Risk escalation records",
      "Risk culture assessment results",
    ],
  },
  {
    id: "occ-heightened-009",
    name: "Independent Audit Coverage",
    description:
      "Maintain independent internal audit function providing risk-based coverage of all material activities, controls, and risk management processes",
    category: "organizational",
    priority: "critical",
    framework: "OCC Heightened Standards",
    domain: "Internal Audit",
    implementationGuidance:
      "1. Develop risk-based annual audit plan covering all material activities and controls. 2. Ensure audit coverage extends to digital asset and emerging technology activities. 3. Maintain auditor independence from activities under review. 4. Staff audit function with qualified professionals including technology and compliance specialists. 5. Report audit findings to audit committee with management response and remediation timelines. 6. Track and monitor audit finding remediation to completion.",
    testingProcedure:
      "Review annual audit plan for risk-based coverage adequacy. Verify auditor independence, qualification records, and finding remediation tracking.",
    evidenceRequired: [
      "Annual audit plan",
      "Audit coverage analysis",
      "Auditor independence and qualification records",
      "Audit finding reports",
      "Remediation tracking dashboard",
    ],
  },
  {
    id: "occ-heightened-010",
    name: "Audit Committee Oversight",
    description:
      "Establish audit committee oversight of internal audit function ensuring independence, adequate resources, and comprehensive coverage per Heightened Standards",
    category: "organizational",
    priority: "high",
    framework: "OCC Heightened Standards",
    domain: "Internal Audit",
    implementationGuidance:
      "1. Establish audit committee charter with defined responsibilities for audit oversight. 2. Ensure audit committee membership includes financial and risk management expertise. 3. Approve annual audit plan and resource allocation. 4. Review significant audit findings and monitor remediation progress. 5. Assess internal audit function effectiveness annually. 6. Approve Chief Audit Executive appointment and compensation.",
    testingProcedure:
      "Review audit committee charter and verify oversight activities. Assess committee meeting quality through minutes review and finding remediation monitoring.",
    evidenceRequired: [
      "Audit committee charter",
      "Committee member qualifications",
      "Audit plan approval records",
      "Finding review and remediation records",
      "Audit function effectiveness assessment",
    ],
  },
  {
    id: "occ-heightened-011",
    name: "Talent Management for Risk Roles",
    description:
      "Implement talent management programs ensuring qualified personnel in risk management, compliance, and audit roles with appropriate training and succession planning",
    category: "organizational",
    priority: "high",
    framework: "OCC Heightened Standards",
    domain: "Talent Management",
    implementationGuidance:
      "1. Define qualifications and competency requirements for risk, compliance, and audit roles. 2. Implement recruitment and retention programs for critical risk positions. 3. Establish training and professional development programs. 4. Develop succession plans for key risk management positions including CRO. 5. Assess talent gaps in emerging areas such as digital assets and cybersecurity. 6. Report talent management metrics to board or compensation committee.",
    testingProcedure:
      "Review talent management programs for risk roles and verify qualification requirements. Assess succession planning completeness for critical positions.",
    evidenceRequired: [
      "Role qualification requirements",
      "Recruitment and retention program documentation",
      "Training program records",
      "Succession plans for key positions",
      "Talent gap assessment",
    ],
  },
  {
    id: "occ-heightened-012",
    name: "Risk Data Aggregation",
    description:
      "Implement risk data aggregation capabilities enabling accurate, complete, and timely risk reporting at enterprise and business-line levels per Basel Committee BCBS 239 principles",
    category: "technical",
    priority: "high",
    framework: "OCC Heightened Standards",
    domain: "Risk Governance Framework",
    implementationGuidance:
      "1. Establish risk data governance including data ownership, quality standards, and lineage. 2. Implement automated risk data aggregation across business lines and risk types. 3. Ensure risk data accuracy, completeness, and timeliness meeting board reporting requirements. 4. Develop ad-hoc risk reporting capabilities for stress scenarios. 5. Implement data quality controls and exception management. 6. Conduct periodic risk data infrastructure assessments against BCBS 239 principles.",
    testingProcedure:
      "Review risk data aggregation capabilities against BCBS 239 principles. Test data quality controls and verify timeliness of risk reporting.",
    evidenceRequired: [
      "Risk data governance framework",
      "Data aggregation architecture documentation",
      "Data quality control records",
      "Ad-hoc reporting capability demonstration",
      "BCBS 239 self-assessment",
    ],
  },
  {
    id: "occ-heightened-013",
    name: "Concentration Risk Management",
    description:
      "Implement concentration risk management across all material exposure types including single-name, sector, geographic, and digital asset concentrations",
    category: "organizational",
    priority: "high",
    framework: "OCC Heightened Standards",
    domain: "Independent Risk Management",
    implementationGuidance:
      "1. Define concentration risk types and measurement methodologies. 2. Establish concentration limits aligned with risk appetite. 3. Implement automated monitoring against concentration thresholds. 4. Report concentration risk exposures to risk committee quarterly. 5. Stress test concentration exposures under adverse scenarios. 6. Include digital asset-specific concentrations (protocol, blockchain, custodian) in monitoring.",
    testingProcedure:
      "Review concentration limit framework and verify automated monitoring. Test stress testing of concentration exposures under adverse scenarios.",
    evidenceRequired: [
      "Concentration risk policy",
      "Concentration limit framework",
      "Monitoring and breach reports",
      "Stress testing results",
      "Risk committee concentration reports",
    ],
  },
  {
    id: "occ-heightened-014",
    name: "Escalation Procedures",
    description:
      "Establish clear escalation procedures ensuring timely communication of risk events, limit breaches, and emerging risks to appropriate management and board levels",
    category: "organizational",
    priority: "high",
    framework: "OCC Heightened Standards",
    domain: "Risk Governance Framework",
    implementationGuidance:
      "1. Define escalation triggers for risk events by type and severity. 2. Establish escalation paths from front-line to senior management and board. 3. Define maximum response times for each escalation level. 4. Implement escalation tracking and documentation requirements. 5. Require post-event review of escalation effectiveness. 6. Train all risk-related personnel on escalation procedures.",
    testingProcedure:
      "Review escalation procedures and test response times for sample risk events. Verify post-event reviews and training completion.",
    evidenceRequired: [
      "Escalation procedures documentation",
      "Escalation trigger definitions",
      "Escalation tracking records",
      "Response time performance data",
      "Training completion records",
    ],
  },
  {
    id: "occ-heightened-015",
    name: "Challenge Function",
    description:
      "Implement effective challenge function within independent risk management ensuring front-line risk-taking decisions are critically reviewed and questioned",
    category: "organizational",
    priority: "high",
    framework: "OCC Heightened Standards",
    domain: "Independent Risk Management",
    implementationGuidance:
      "1. Define challenge function scope covering material risk decisions and new activities. 2. Establish procedures for IRM review and challenge of front-line risk assessments. 3. Document challenge outcomes including conditions and mitigants required. 4. Implement challenge escalation for unresolved disagreements. 5. Track challenge function activities and outcomes for effectiveness measurement. 6. Report challenge function metrics to board risk committee.",
    testingProcedure:
      "Review challenge function procedures and sample challenge outcomes. Assess quality and independence of challenge activities and escalation effectiveness.",
    evidenceRequired: [
      "Challenge function procedures",
      "Challenge activity records",
      "Challenge outcome documentation",
      "Escalation records for disagreements",
      "Challenge effectiveness metrics",
    ],
  },
];

// ============================================
// US CONSUMER COMPLIANCE
// UDAAP, Reg E, Reg P, E-SIGN Act - 18 Controls
// ============================================

export const US_CONSUMER_COMPLIANCE_CONTROLS: ComplianceControl[] = [
  {
    id: "us-consumer-001",
    name: "UDAAP Risk Identification",
    description:
      "Implement systematic identification of unfair, deceptive, or abusive acts or practices (UDAAP) risks across all consumer-facing products and services including digital asset offerings",
    category: "organizational",
    priority: "critical",
    framework: "US Consumer Compliance",
    domain: "UDAAP - Unfair/Deceptive/Abusive Acts",
    implementationGuidance:
      "1. Establish UDAAP risk assessment framework for all consumer products and services. 2. Review marketing materials, disclosures, and terms for UDAAP risks. 3. Conduct UDAAP risk assessments during new product development. 4. Monitor regulatory enforcement actions for emerging UDAAP theories. 5. Implement UDAAP compliance training for product, marketing, and service teams. 6. Document UDAAP risk analysis for each product line with mitigation measures.",
    testingProcedure:
      "Review UDAAP risk assessments for completeness across all consumer products. Verify marketing material reviews and new product UDAAP analysis.",
    evidenceRequired: [
      "UDAAP risk assessment framework",
      "Product-level UDAAP risk analyses",
      "Marketing material review records",
      "Enforcement action monitoring log",
      "UDAAP training records",
    ],
  },
  {
    id: "us-consumer-002",
    name: "Unfairness Analysis",
    description:
      "Conduct unfairness analysis under Section 5 of the FTC Act ensuring practices do not cause substantial injury to consumers that is not reasonably avoidable or outweighed by countervailing benefits",
    category: "organizational",
    priority: "critical",
    framework: "US Consumer Compliance",
    domain: "UDAAP - Unfair/Deceptive/Abusive Acts",
    implementationGuidance:
      "1. Apply three-prong unfairness test: substantial injury, not reasonably avoidable, no offsetting benefits. 2. Review fee structures for unfair practices (excessive fees, hidden charges). 3. Assess product design for features that may trap consumers or prevent account closure. 4. Evaluate digital asset product risks including volatility disclosures. 5. Document unfairness analysis conclusions and rationale. 6. Implement monitoring for emerging unfairness risks from customer complaints.",
    testingProcedure:
      "Review unfairness analysis documentation for consumer-facing products. Test fee structures and account closure procedures for unfair practice indicators.",
    evidenceRequired: [
      "Unfairness analysis worksheets",
      "Fee structure review documentation",
      "Product design assessment records",
      "Digital asset volatility disclosure review",
      "Complaint-based unfairness monitoring",
    ],
  },
  {
    id: "us-consumer-003",
    name: "Deception Analysis",
    description:
      "Evaluate all consumer-facing communications for deceptive practices including misleading representations, omissions, or implications likely to mislead reasonable consumers",
    category: "organizational",
    priority: "critical",
    framework: "US Consumer Compliance",
    domain: "UDAAP - Unfair/Deceptive/Abusive Acts",
    implementationGuidance:
      "1. Apply FTC deception standard: material representation or omission likely to mislead reasonable consumer. 2. Review advertising and promotional materials for misleading claims. 3. Evaluate product disclosures for clarity and completeness. 4. Assess digital asset marketing for misleading performance or safety claims. 5. Implement pre-publication review process for all consumer-facing communications. 6. Monitor social media and influencer marketing for compliance with deception standards.",
    testingProcedure:
      "Review consumer-facing communications for deceptive practice indicators. Verify pre-publication review process compliance and assess disclosure clarity.",
    evidenceRequired: [
      "Deception analysis documentation",
      "Pre-publication review records",
      "Advertising and marketing review files",
      "Digital asset marketing compliance records",
      "Social media monitoring reports",
    ],
  },
  {
    id: "us-consumer-004",
    name: "Abusive Practices Prevention",
    description:
      "Prevent abusive practices under the Dodd-Frank Act that materially interfere with consumers' ability to understand product terms or take unreasonable advantage of consumer vulnerabilities",
    category: "organizational",
    priority: "critical",
    framework: "US Consumer Compliance",
    domain: "UDAAP - Unfair/Deceptive/Abusive Acts",
    implementationGuidance:
      "1. Evaluate products for features that interfere with consumer understanding. 2. Assess whether product complexity creates unreasonable advantage over consumers. 3. Review terms and conditions for comprehensibility using readability standards. 4. Identify vulnerable consumer segments and implement enhanced protections. 5. Assess power imbalances in consumer relationships including lock-in effects. 6. Document abusiveness analysis for digital asset products considering consumer sophistication levels.",
    testingProcedure:
      "Review abusiveness analysis documentation for consumer products. Test terms and conditions readability and evaluate vulnerable consumer protections.",
    evidenceRequired: [
      "Abusiveness analysis worksheets",
      "Terms readability assessment",
      "Vulnerable consumer protection documentation",
      "Product complexity evaluation",
      "Consumer understanding testing results",
    ],
  },
  {
    id: "us-consumer-005",
    name: "Complaint Monitoring for UDAAP",
    description:
      "Implement consumer complaint monitoring and analysis to identify potential UDAAP violations and emerging consumer harm trends",
    category: "organizational",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "UDAAP - Unfair/Deceptive/Abusive Acts",
    implementationGuidance:
      "1. Establish complaint categorization taxonomy including UDAAP-specific categories. 2. Implement complaint trend analysis with UDAAP risk indicators. 3. Monitor CFPB Consumer Complaint Database for institution and industry trends. 4. Escalate UDAAP-indicative complaint patterns to compliance management. 5. Report complaint metrics and UDAAP trends to board or compliance committee. 6. Implement root cause analysis for recurring complaint themes.",
    testingProcedure:
      "Review complaint monitoring system and verify UDAAP categorization accuracy. Assess trend analysis and escalation procedures for UDAAP-indicative complaints.",
    evidenceRequired: [
      "Complaint categorization taxonomy",
      "Complaint trend analysis reports",
      "CFPB database monitoring records",
      "Escalation records for UDAAP patterns",
      "Root cause analysis documentation",
    ],
  },
  {
    id: "us-consumer-006",
    name: "Regulation E Error Resolution Procedures",
    description:
      "Implement error resolution procedures for electronic fund transfers per Regulation E (12 CFR Part 1005) Section 1005.11 including investigation timelines and provisional crediting",
    category: "organizational",
    priority: "critical",
    framework: "US Consumer Compliance",
    domain: "Reg E - Electronic Fund Transfers",
    implementationGuidance:
      "1. Establish error notice receipt and investigation procedures per Reg E Section 1005.11. 2. Implement 10 business day investigation timeline (45 days with provisional credit). 3. Provide provisional credit within 10 business days for amounts exceeding $50. 4. Complete investigation and determine error resolution within required timeframes. 5. Provide written explanation if error not confirmed. 6. Document investigation findings and retain records for at least two years.",
    testingProcedure:
      "Review error resolution procedures and verify compliance with Reg E timelines. Test sample error investigations for provisional crediting accuracy and investigation completeness.",
    evidenceRequired: [
      "Error resolution procedures per Reg E",
      "Investigation timeline tracking records",
      "Provisional credit processing records",
      "Written explanation samples for denied claims",
      "Investigation documentation files",
    ],
  },
  {
    id: "us-consumer-007",
    name: "Regulation E Initial Disclosures",
    description:
      "Provide required initial disclosures to consumers before the first electronic fund transfer per Regulation E Section 1005.7 including account terms and error resolution rights",
    category: "organizational",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "Reg E - Electronic Fund Transfers",
    implementationGuidance:
      "1. Prepare initial disclosures containing all required Reg E content. 2. Disclose consumer liability for unauthorized transfers. 3. Describe types of EFT services available and any applicable fees. 4. Explain error resolution procedures and consumer's rights. 5. Disclose right to receive documentation of transfers. 6. Deliver disclosures before first EFT or at account opening in compliance with delivery requirements.",
    testingProcedure:
      "Review initial disclosure content for Reg E compliance. Verify delivery timing and method for initial disclosures to new account holders.",
    evidenceRequired: [
      "Initial disclosure document template",
      "Disclosure content compliance checklist",
      "Disclosure delivery records",
      "Consumer acknowledgment records",
      "Disclosure update history",
    ],
  },
  {
    id: "us-consumer-008",
    name: "Unauthorized Transfer Liability Limits",
    description:
      "Apply proper consumer liability limits for unauthorized electronic fund transfers per Regulation E Section 1005.6 based on timing of consumer notification",
    category: "organizational",
    priority: "critical",
    framework: "US Consumer Compliance",
    domain: "Reg E - Electronic Fund Transfers",
    implementationGuidance:
      "1. Apply $50 maximum liability if consumer notifies within 2 business days of learning of loss. 2. Apply $500 maximum if notification between 2 and 60 days after statement. 3. Apply unlimited liability only if consumer fails to report within 60 days of statement. 4. Implement systems to track notification timing for liability determination. 5. Extend zero-liability protection for regulated debit card transactions. 6. Train customer service on proper liability limit application and consumer rights.",
    testingProcedure:
      "Review unauthorized transfer claims and verify proper liability limit application. Test notification timing tracking and liability determination accuracy.",
    evidenceRequired: [
      "Liability limit application procedures",
      "Notification timing tracking records",
      "Claim resolution with liability determination",
      "Customer service training records",
      "Liability limit compliance testing results",
    ],
  },
  {
    id: "us-consumer-009",
    name: "Periodic Statement Requirements",
    description:
      "Provide periodic statements for electronic fund transfer accounts per Regulation E Section 1005.9 including required transaction detail and error resolution notice",
    category: "organizational",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "Reg E - Electronic Fund Transfers",
    implementationGuidance:
      "1. Generate periodic statements at least monthly for accounts with EFT activity. 2. Include all required information: amount, date, type, account number, and terminal location. 3. Include fees charged and account balances. 4. Provide telephone number and address for error inquiries. 5. Include error resolution notice on or with each statement. 6. Deliver statements within regulatory timeframes.",
    testingProcedure:
      "Review periodic statement content for Reg E compliance. Verify statement delivery timeliness and error resolution notice inclusion.",
    evidenceRequired: [
      "Periodic statement template",
      "Statement content compliance checklist",
      "Statement delivery records",
      "Error resolution notice documentation",
      "Statement generation and delivery SLA records",
    ],
  },
  {
    id: "us-consumer-010",
    name: "Preauthorized Transfer Rules",
    description:
      "Comply with Regulation E requirements for preauthorized electronic fund transfers including authorization, notice, and stop-payment procedures per Section 1005.10",
    category: "organizational",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "Reg E - Electronic Fund Transfers",
    implementationGuidance:
      "1. Obtain written or similar authorization before initiating preauthorized transfers. 2. Provide consumer with copy of authorization. 3. Implement procedures for varying-amount preauthorized transfers requiring advance notice. 4. Process stop-payment requests for preauthorized transfers within 3 business days of oral/written notice. 5. Implement stop-payment confirmation in writing within 14 days. 6. Handle preauthorized payroll and government benefit transfers per applicable provisions.",
    testingProcedure:
      "Review preauthorized transfer authorization procedures and stop-payment processing. Test advance notice procedures for varying-amount transfers.",
    evidenceRequired: [
      "Preauthorized transfer authorization records",
      "Stop-payment processing procedures",
      "Advance notice procedures for varying amounts",
      "Written confirmation of stop-payment records",
      "Authorization documentation samples",
    ],
  },
  {
    id: "us-consumer-011",
    name: "Regulation P Privacy Notice Delivery",
    description:
      "Deliver initial and annual privacy notices to consumers per Regulation P (12 CFR Part 1016) describing the institution's information sharing practices",
    category: "organizational",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "Reg P - Financial Privacy",
    implementationGuidance:
      "1. Prepare privacy notice containing all required categories per Reg P Section 1016.6. 2. Deliver initial privacy notice at time of establishing customer relationship. 3. Deliver annual privacy notice to all customers (unless meeting alternative delivery exception). 4. Describe categories of personal information collected and disclosed. 5. Identify categories of affiliates and nonaffiliated third parties receiving information. 6. Explain consumer's right to opt out of certain information sharing.",
    testingProcedure:
      "Review privacy notice content for Reg P compliance. Verify initial and annual delivery procedures and consumer acknowledgment.",
    evidenceRequired: [
      "Privacy notice document",
      "Initial delivery records",
      "Annual delivery records",
      "Content compliance checklist",
      "Opt-out right disclosure documentation",
    ],
  },
  {
    id: "us-consumer-012",
    name: "Opt-Out Rights Under Regulation P",
    description:
      "Provide consumers with opt-out rights for sharing nonpublic personal information with nonaffiliated third parties per Regulation P Section 1016.7",
    category: "organizational",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "Reg P - Financial Privacy",
    implementationGuidance:
      "1. Identify information sharing practices requiring opt-out rights. 2. Provide clear and conspicuous opt-out notice describing opt-out methods. 3. Offer reasonable opt-out methods (toll-free number, web form, mail-in form). 4. Process opt-out requests within 30 days per regulatory requirements. 5. Maintain opt-out election records and honor elections going forward. 6. Include opt-out notice with initial and annual privacy notices.",
    testingProcedure:
      "Review opt-out notice clarity and method availability. Test opt-out processing timeliness and verify information sharing cessation after opt-out.",
    evidenceRequired: [
      "Opt-out notice documentation",
      "Opt-out method implementation records",
      "Opt-out processing records",
      "Opt-out election database",
      "Information sharing cessation verification",
    ],
  },
  {
    id: "us-consumer-013",
    name: "Information Sharing Restrictions",
    description:
      "Implement restrictions on sharing nonpublic personal information with nonaffiliated third parties per Regulation P and Gramm-Leach-Bliley Act requirements",
    category: "organizational",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "Reg P - Financial Privacy",
    implementationGuidance:
      "1. Identify all nonpublic personal information (NPI) data elements. 2. Map information sharing flows to nonaffiliated third parties. 3. Determine applicable exceptions (joint marketing, service providers, legal requirements). 4. Implement contractual restrictions for service provider information sharing. 5. Maintain information sharing agreements with required confidentiality provisions. 6. Conduct periodic review of information sharing practices for compliance.",
    testingProcedure:
      "Review information sharing flows and verify applicable exceptions. Test service provider contractual restrictions and confidentiality provisions.",
    evidenceRequired: [
      "NPI data element inventory",
      "Information sharing flow map",
      "Exception applicability analysis",
      "Service provider agreements",
      "Periodic compliance review records",
    ],
  },
  {
    id: "us-consumer-014",
    name: "Annual Privacy Notice",
    description:
      "Deliver annual privacy notices to customers per Regulation P requirements unless qualifying for the alternative delivery exception under Section 1016.5(e)",
    category: "organizational",
    priority: "medium",
    framework: "US Consumer Compliance",
    domain: "Reg P - Financial Privacy",
    implementationGuidance:
      "1. Determine whether the alternative delivery exception under 1016.5(e) applies. 2. If exception does not apply, deliver annual privacy notice within 12 months of previous notice. 3. Ensure annual notice content matches current information sharing practices. 4. Select appropriate delivery method (mail, electronic, or account statement insert). 5. Track annual notice delivery for compliance verification. 6. Update annual notice promptly when information sharing practices materially change.",
    testingProcedure:
      "Verify annual privacy notice delivery compliance or alternative delivery exception qualification. Review notice content for accuracy and currency.",
    evidenceRequired: [
      "Annual privacy notice template",
      "Delivery tracking records",
      "Alternative delivery exception analysis",
      "Content accuracy review",
      "Material change update records",
    ],
  },
  {
    id: "us-consumer-015",
    name: "E-SIGN Consent Requirements",
    description:
      "Obtain valid consumer consent for electronic delivery of disclosures and records per the Electronic Signatures in Global and National Commerce Act (E-SIGN) Section 101(c)",
    category: "organizational",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "E-SIGN Act",
    implementationGuidance:
      "1. Provide clear and conspicuous E-SIGN consent disclosure before obtaining consent. 2. Disclose right to receive paper records and any fees for paper delivery. 3. Specify hardware and software requirements for accessing electronic records. 4. Inform consumer of right to withdraw consent and consequences of withdrawal. 5. Obtain affirmative consent through electronic means demonstrating ability to access records. 6. Retain consent documentation including timestamp and method of consent.",
    testingProcedure:
      "Review E-SIGN consent disclosure content and consent capture process. Verify that consent includes all required E-SIGN elements and consumer affirmative action.",
    evidenceRequired: [
      "E-SIGN consent disclosure",
      "Consent capture process documentation",
      "Consent records with timestamps",
      "Hardware/software requirement disclosures",
      "Consent withdrawal procedure",
    ],
  },
  {
    id: "us-consumer-016",
    name: "Electronic Record Retention",
    description:
      "Retain electronically delivered records in accessible format for the legally required retention period per E-SIGN Act and applicable record retention requirements",
    category: "technical",
    priority: "high",
    framework: "US Consumer Compliance",
    domain: "E-SIGN Act",
    implementationGuidance:
      "1. Establish electronic record retention schedule aligned with regulatory requirements. 2. Ensure electronic records are stored in formats that remain accessible and readable. 3. Implement record integrity controls preventing unauthorized alteration. 4. Provide consumers with ability to access, download, and print electronic records. 5. Migrate electronic records to updated formats as technology changes. 6. Maintain backup and disaster recovery for electronic record repositories.",
    testingProcedure:
      "Review electronic record retention practices and verify accessibility across retention periods. Test consumer access to electronic records and format integrity.",
    evidenceRequired: [
      "Electronic record retention schedule",
      "Record accessibility verification",
      "Record integrity control documentation",
      "Consumer access testing results",
      "Backup and recovery procedures",
    ],
  },
  {
    id: "us-consumer-017",
    name: "Consumer Withdrawal of E-SIGN Consent",
    description:
      "Implement procedures for processing consumer withdrawal of E-SIGN consent including transition to paper delivery within required timeframes",
    category: "organizational",
    priority: "medium",
    framework: "US Consumer Compliance",
    domain: "E-SIGN Act",
    implementationGuidance:
      "1. Provide clear instructions for consumers to withdraw E-SIGN consent. 2. Process consent withdrawal requests within reasonable timeframe. 3. Transition to paper delivery for all applicable disclosures after withdrawal. 4. Notify consumer of any fee changes resulting from paper delivery. 5. Document consent withdrawal processing and delivery method changes. 6. Ensure prior electronic records remain accessible to consumer after withdrawal.",
    testingProcedure:
      "Review consent withdrawal procedures and verify processing timeliness. Test transition from electronic to paper delivery and consumer notification.",
    evidenceRequired: [
      "Consent withdrawal procedures",
      "Withdrawal processing records",
      "Paper delivery transition documentation",
      "Fee change notifications",
      "Prior record accessibility verification",
    ],
  },
  {
    id: "us-consumer-018",
    name: "Disclosure Formatting Requirements",
    description:
      "Ensure all electronic disclosures meet formatting, accessibility, and readability requirements under E-SIGN Act and applicable consumer protection regulations",
    category: "technical",
    priority: "medium",
    framework: "US Consumer Compliance",
    domain: "E-SIGN Act",
    implementationGuidance:
      "1. Format electronic disclosures to be clear and conspicuous on intended display devices. 2. Ensure disclosures are accessible on mobile devices and various screen sizes. 3. Implement ADA/Section 508 accessibility standards for electronic disclosures. 4. Use plain language and appropriate reading level for consumer disclosures. 5. Test disclosure rendering across supported browsers and devices. 6. Maintain disclosure templates with version control and change tracking.",
    testingProcedure:
      "Review electronic disclosure formatting and test rendering across devices. Verify accessibility compliance and readability standards.",
    evidenceRequired: [
      "Disclosure formatting standards",
      "Cross-device rendering test results",
      "Accessibility compliance assessment",
      "Readability analysis documentation",
      "Template version control records",
    ],
  },
];

// ============================================
// OCC SAFETY & SOUNDNESS FOR DIGITAL ASSETS
// Digital Asset Risk Management - 20 Controls
// ============================================

export const OCC_SAFETY_SOUNDNESS_DA_CONTROLS: ComplianceControl[] = [
  {
    id: "occ-ssda-001",
    name: "Capital Adequacy for Digital Asset Risk",
    description:
      "Maintain adequate capital reserves commensurate with risks arising from digital asset activities including market, credit, operational, and compliance risk exposures",
    category: "organizational",
    priority: "critical",
    framework: "OCC Safety & Soundness DA",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Assess capital impact of digital asset exposures under current Basel capital framework. 2. Apply appropriate risk weights to digital asset holdings per applicable guidance. 3. Evaluate need for additional capital buffers for digital asset activity risk. 4. Include digital asset risks in Internal Capital Adequacy Assessment Process (ICAAP). 5. Stress test capital adequacy under digital asset-specific adverse scenarios. 6. Report digital asset capital impact to board and regulators through Call Report and CCAR/DFAST processes.",
    testingProcedure:
      "Review capital adequacy analysis for digital asset activities and verify risk weight application. Test stress testing scenarios and evaluate capital buffer adequacy.",
    evidenceRequired: [
      "Capital adequacy assessment for digital assets",
      "Risk weight application documentation",
      "ICAAP integration records",
      "Digital asset stress testing results",
      "Regulatory capital reporting",
    ],
  },
  {
    id: "occ-ssda-002",
    name: "Liquidity Stress Testing",
    description:
      "Conduct liquidity stress testing incorporating digital asset-specific scenarios including rapid redemptions, market dislocations, and counterparty failures",
    category: "organizational",
    priority: "critical",
    framework: "OCC Safety & Soundness DA",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Develop liquidity stress scenarios specific to digital asset activities. 2. Model rapid stablecoin redemption scenarios and asset liquidation under stress. 3. Assess digital asset market liquidity under stressed conditions. 4. Evaluate counterparty failure impacts on digital asset operations. 5. Determine contingency funding needs for digital asset-related liquidity demands. 6. Report stress testing results to ALCO and board risk committee.",
    testingProcedure:
      "Review liquidity stress testing methodology and scenario design. Verify model adequacy and assess contingency funding plan for digital asset scenarios.",
    evidenceRequired: [
      "Liquidity stress testing methodology",
      "Digital asset stress scenarios",
      "Stress testing model documentation",
      "Contingency funding plan",
      "ALCO and board reporting",
    ],
  },
  {
    id: "occ-ssda-003",
    name: "Operational Resilience Framework",
    description:
      "Establish operational resilience framework for digital asset operations ensuring critical services can withstand and recover from severe operational disruptions",
    category: "organizational",
    priority: "critical",
    framework: "OCC Safety & Soundness DA",
    domain: "Operational Resilience",
    implementationGuidance:
      "1. Identify important business services related to digital asset operations. 2. Set impact tolerances for disruption of critical digital asset services. 3. Map dependencies including technology, people, processes, and third parties. 4. Conduct scenario testing to verify ability to remain within impact tolerances. 5. Develop remediation plans for identified vulnerabilities. 6. Report operational resilience posture to board and regulators.",
    testingProcedure:
      "Review operational resilience framework documentation and verify impact tolerance definitions. Test scenario exercises and evaluate remediation of identified vulnerabilities.",
    evidenceRequired: [
      "Operational resilience framework",
      "Important business service identification",
      "Impact tolerance definitions",
      "Scenario testing results",
      "Remediation plans and tracking",
    ],
  },
  {
    id: "occ-ssda-004",
    name: "Cyber Risk Management Program",
    description:
      "Implement comprehensive cyber risk management program for digital asset infrastructure per OCC Heightened Standards and FFIEC cybersecurity guidance",
    category: "technical",
    priority: "critical",
    framework: "OCC Safety & Soundness DA",
    domain: "Cyber Risk",
    implementationGuidance:
      "1. Conduct cyber risk assessment specific to digital asset systems and blockchain infrastructure. 2. Implement defense-in-depth controls for custody, trading, and settlement systems. 3. Deploy advanced threat detection and monitoring for crypto-specific attack vectors. 4. Implement secure key management with HSM-based infrastructure. 5. Establish cyber incident response procedures for digital asset-specific events. 6. Conduct regular penetration testing and red team exercises targeting digital asset systems.",
    testingProcedure:
      "Review cyber risk management program and verify coverage of digital asset infrastructure. Test incident response procedures and evaluate penetration testing results.",
    evidenceRequired: [
      "Cyber risk assessment for digital assets",
      "Defense-in-depth control documentation",
      "Threat detection and monitoring records",
      "Incident response procedures",
      "Penetration testing and red team reports",
    ],
  },
  {
    id: "occ-ssda-005",
    name: "Vulnerability Management",
    description:
      "Implement vulnerability management program for all digital asset systems including smart contract analysis, blockchain protocol assessment, and traditional IT vulnerability scanning",
    category: "technical",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Cyber Risk",
    implementationGuidance:
      "1. Conduct regular vulnerability scanning of digital asset infrastructure. 2. Perform smart contract security audits before deployment and after updates. 3. Monitor blockchain protocol vulnerabilities and assess impact on bank operations. 4. Establish vulnerability remediation SLAs based on severity (critical: 72 hours, high: 30 days). 5. Track vulnerability remediation to closure with verification testing. 6. Report vulnerability metrics and trends to CISO and risk management.",
    testingProcedure:
      "Review vulnerability management program and verify scanning coverage. Test remediation SLA compliance and verify closure of critical vulnerabilities.",
    evidenceRequired: [
      "Vulnerability scanning reports",
      "Smart contract audit reports",
      "Protocol vulnerability monitoring records",
      "Remediation tracking records",
      "Vulnerability metrics and trend reports",
    ],
  },
  {
    id: "occ-ssda-006",
    name: "Digital Asset Valuation Methodology",
    description:
      "Establish robust valuation methodology for digital assets ensuring accurate, reliable, and auditable fair value determinations per applicable accounting standards",
    category: "technical",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Model Risk",
    implementationGuidance:
      "1. Define valuation hierarchy for digital assets (Level 1, 2, 3 per ASC 820). 2. Identify reliable pricing sources and implement pricing source hierarchy. 3. Develop valuation procedures for illiquid or thinly traded digital assets. 4. Implement independent price verification (IPV) for digital asset valuations. 5. Document valuation methodology including assumptions and limitations. 6. Conduct periodic valuation methodology review and backtesting.",
    testingProcedure:
      "Review valuation methodology documentation and verify pricing source reliability. Test independent price verification procedures and assess valuation accuracy.",
    evidenceRequired: [
      "Valuation methodology documentation",
      "Pricing source hierarchy",
      "Independent price verification records",
      "Valuation backtesting results",
      "Methodology review records",
    ],
  },
  {
    id: "occ-ssda-007",
    name: "Model Risk Management for Pricing",
    description:
      "Apply model risk management per OCC Bulletin 2011-12 (SR 11-7) to all models used for digital asset pricing, risk measurement, and valuation",
    category: "organizational",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Model Risk",
    implementationGuidance:
      "1. Maintain model inventory including all digital asset pricing and risk models. 2. Conduct independent model validation before deployment and periodically thereafter. 3. Implement model performance monitoring and outcome analysis. 4. Establish model risk tiering based on materiality and complexity. 5. Document model assumptions, limitations, and compensating controls. 6. Report model risk to model risk management function and risk committee.",
    testingProcedure:
      "Review model inventory and validation reports for digital asset models. Verify ongoing model performance monitoring and outcome analysis.",
    evidenceRequired: [
      "Model inventory for digital assets",
      "Independent model validation reports",
      "Model performance monitoring records",
      "Model risk tiering documentation",
      "Risk committee model risk reports",
    ],
  },
  {
    id: "occ-ssda-008",
    name: "Vendor Due Diligence for Crypto Services",
    description:
      "Conduct enhanced vendor due diligence for all third-party providers of cryptocurrency and digital asset services per OCC Bulletin 2023-17",
    category: "organizational",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Vendor/Third-Party Risk",
    implementationGuidance:
      "1. Identify and risk-rate all crypto service vendors (custody, trading, analytics, infrastructure). 2. Conduct enhanced due diligence for critical and high-risk crypto vendors. 3. Assess vendor financial condition, regulatory compliance, and operational capability. 4. Evaluate vendor cybersecurity and key management practices. 5. Include contractual provisions for audit rights, data protection, and regulatory compliance. 6. Establish ongoing monitoring program with defined performance metrics and risk indicators.",
    testingProcedure:
      "Review vendor due diligence files for crypto service providers and verify risk rating accuracy. Test ongoing monitoring activities and contractual compliance.",
    evidenceRequired: [
      "Vendor risk rating matrix",
      "Enhanced due diligence packages",
      "Financial condition assessments",
      "Cybersecurity evaluation reports",
      "Ongoing monitoring records",
    ],
  },
  {
    id: "occ-ssda-009",
    name: "Third-Party Technology Risk",
    description:
      "Assess and manage technology risks associated with third-party digital asset service providers including API dependencies, blockchain infrastructure, and cloud services",
    category: "technical",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Vendor/Third-Party Risk",
    implementationGuidance:
      "1. Inventory technology dependencies on third-party crypto service providers. 2. Assess API security and reliability for third-party integrations. 3. Evaluate third-party blockchain infrastructure for resilience and security. 4. Review third-party cloud service configurations and shared responsibility models. 5. Implement monitoring for third-party technology performance and availability. 6. Develop contingency plans for third-party technology failures.",
    testingProcedure:
      "Review third-party technology risk assessments and verify dependency mapping. Test contingency plans for third-party technology failure scenarios.",
    evidenceRequired: [
      "Technology dependency inventory",
      "API security assessments",
      "Blockchain infrastructure evaluations",
      "Cloud service configuration reviews",
      "Contingency plan documentation",
    ],
  },
  {
    id: "occ-ssda-010",
    name: "Incident Response for Digital Asset Events",
    description:
      "Establish incident response procedures specific to digital asset events including private key compromise, smart contract exploits, blockchain forks, and exchange failures",
    category: "organizational",
    priority: "critical",
    framework: "OCC Safety & Soundness DA",
    domain: "Incident Management",
    implementationGuidance:
      "1. Define digital asset-specific incident types and severity classifications. 2. Establish response procedures for key compromise including emergency key rotation. 3. Define procedures for smart contract exploit response including fund protection. 4. Establish blockchain fork response procedures including asset protection. 5. Develop counterparty failure response for exchange and custodian incidents. 6. Coordinate incident response with law enforcement, regulators, and affected clients.",
    testingProcedure:
      "Review digital asset incident response plans and verify coverage of key event types. Conduct tabletop exercises for digital asset-specific incidents.",
    evidenceRequired: [
      "Digital asset incident response plan",
      "Incident type classification",
      "Key compromise response procedures",
      "Tabletop exercise results",
      "Regulatory notification procedures",
    ],
  },
  {
    id: "occ-ssda-011",
    name: "Blockchain Monitoring",
    description:
      "Implement blockchain monitoring capabilities for transaction surveillance, compliance screening, and risk detection across digital asset activities",
    category: "technical",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Cyber Risk",
    implementationGuidance:
      "1. Deploy blockchain analytics tools for transaction monitoring and risk scoring. 2. Implement real-time screening against sanctions lists and known illicit addresses. 3. Monitor for unusual transaction patterns indicating potential fraud or money laundering. 4. Track exposure to high-risk services (mixers, darknet markets, unhosted wallets). 5. Generate suspicious activity alerts for AML investigation. 6. Maintain blockchain monitoring records for regulatory examination.",
    testingProcedure:
      "Review blockchain monitoring tool deployment and screening effectiveness. Test alert generation and investigate sample suspicious activity scenarios.",
    evidenceRequired: [
      "Blockchain analytics tool documentation",
      "Sanctions screening configuration",
      "Transaction monitoring rules",
      "Alert investigation records",
      "Regulatory examination records",
    ],
  },
  {
    id: "occ-ssda-012",
    name: "Data Governance for DLT",
    description:
      "Implement data governance framework for distributed ledger technology data including data quality, lineage, retention, and privacy considerations",
    category: "organizational",
    priority: "medium",
    framework: "OCC Safety & Soundness DA",
    domain: "Operational Resilience",
    implementationGuidance:
      "1. Define data governance policies for DLT and blockchain data. 2. Classify blockchain data by sensitivity and regulatory treatment. 3. Establish data lineage tracking from on-chain to off-chain systems. 4. Address privacy considerations for personal data on immutable ledgers. 5. Implement data retention policies accounting for blockchain immutability. 6. Define data quality controls for blockchain-sourced information.",
    testingProcedure:
      "Review DLT data governance framework and verify data classification. Test data lineage tracking and assess privacy controls for blockchain data.",
    evidenceRequired: [
      "DLT data governance policy",
      "Data classification records",
      "Data lineage documentation",
      "Privacy impact assessment for DLT",
      "Data quality control records",
    ],
  },
  {
    id: "occ-ssda-013",
    name: "Change Management for Digital Asset Systems",
    description:
      "Implement change management procedures for all digital asset technology systems ensuring controlled, tested, and approved modifications to production environments",
    category: "technical",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Operational Resilience",
    implementationGuidance:
      "1. Establish change management policy for digital asset systems including custody platforms. 2. Implement change request, approval, testing, and deployment workflows. 3. Require independent security review for changes affecting key management or asset custody. 4. Conduct regression testing for system changes impacting transaction processing. 5. Implement rollback procedures for failed or problematic changes. 6. Maintain change log with audit trail of all production changes.",
    testingProcedure:
      "Review change management procedures and verify adherence for recent system changes. Test rollback procedures and evaluate security review completion for critical changes.",
    evidenceRequired: [
      "Change management policy",
      "Change request and approval records",
      "Security review documentation",
      "Testing and deployment records",
      "Change log and audit trail",
    ],
  },
  {
    id: "occ-ssda-014",
    name: "Business Continuity Planning for Digital Assets",
    description:
      "Maintain business continuity plans addressing digital asset-specific disruption scenarios including blockchain outages, key recovery, and custody system failures",
    category: "organizational",
    priority: "critical",
    framework: "OCC Safety & Soundness DA",
    domain: "Operational Resilience",
    implementationGuidance:
      "1. Identify critical digital asset functions requiring continuity planning. 2. Define recovery time and recovery point objectives for digital asset systems. 3. Establish alternate processing capabilities for custody and settlement functions. 4. Implement key material backup and recovery procedures across diverse geographic locations. 5. Test BCP for digital asset-specific scenarios annually. 6. Coordinate BCP with third-party crypto service providers.",
    testingProcedure:
      "Review digital asset BCP documentation and verify RTO/RPO definitions. Evaluate annual BCP testing results and assess third-party coordination.",
    evidenceRequired: [
      "Digital asset BCP documentation",
      "RTO/RPO definitions",
      "Alternate processing documentation",
      "Key backup and recovery procedures",
      "Annual BCP test results",
    ],
  },
  {
    id: "occ-ssda-015",
    name: "Concentration Risk in Digital Assets",
    description:
      "Monitor and manage concentration risk exposures arising from digital asset activities including single-protocol, single-custodian, and single-asset concentrations",
    category: "organizational",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Define concentration risk types for digital assets (protocol, custodian, blockchain, counterparty). 2. Establish concentration limits aligned with board-approved risk appetite. 3. Implement automated monitoring of digital asset concentration exposures. 4. Conduct concentration stress testing under adverse scenarios. 5. Report concentration exposures to risk committee quarterly. 6. Develop concentration mitigation strategies including diversification requirements.",
    testingProcedure:
      "Review concentration risk framework for digital assets and verify limit monitoring. Test concentration stress testing and assess mitigation strategy effectiveness.",
    evidenceRequired: [
      "Digital asset concentration policy",
      "Concentration limit framework",
      "Automated monitoring records",
      "Concentration stress testing results",
      "Risk committee concentration reports",
    ],
  },
  {
    id: "occ-ssda-016",
    name: "Market Risk for Volatile Assets",
    description:
      "Implement market risk management for digital assets addressing extreme volatility, liquidity risk, and correlation instability inherent in crypto markets",
    category: "technical",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Develop market risk measurement methodologies appropriate for digital asset volatility. 2. Implement VaR/Expected Shortfall calculations with extended lookback periods. 3. Establish position limits and stop-loss triggers for digital asset portfolios. 4. Conduct historical and hypothetical stress testing for crypto market scenarios. 5. Monitor correlations between digital assets and traditional markets. 6. Report market risk metrics daily to trading desk management and weekly to risk committee.",
    testingProcedure:
      "Review market risk measurement methodology and verify model adequacy for digital asset volatility. Test position limit monitoring and stress testing procedures.",
    evidenceRequired: [
      "Market risk methodology documentation",
      "VaR/ES calculation records",
      "Position limit monitoring records",
      "Stress testing results",
      "Market risk reporting",
    ],
  },
  {
    id: "occ-ssda-017",
    name: "Credit Risk Assessment for Digital Assets",
    description:
      "Assess credit risk arising from digital asset activities including counterparty risk, DeFi protocol exposure, and lending against digital asset collateral",
    category: "organizational",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Capital & Liquidity",
    implementationGuidance:
      "1. Establish credit risk assessment framework for digital asset counterparties. 2. Evaluate counterparty creditworthiness including crypto-native entities. 3. Implement collateral management for digital asset-backed lending with appropriate haircuts. 4. Assess DeFi protocol credit risk including smart contract failure. 5. Monitor digital asset counterparty exposures against approved limits. 6. Conduct credit stress testing for digital asset-specific adverse scenarios.",
    testingProcedure:
      "Review credit risk assessment framework for digital assets and verify counterparty evaluation procedures. Test collateral management and stress testing for digital asset lending.",
    evidenceRequired: [
      "Credit risk assessment framework",
      "Counterparty evaluation documentation",
      "Collateral management procedures",
      "DeFi protocol risk assessments",
      "Credit stress testing results",
    ],
  },
  {
    id: "occ-ssda-018",
    name: "Internal Controls Effectiveness",
    description:
      "Maintain effective internal controls over digital asset operations ensuring accuracy of financial reporting, compliance, and operational efficiency",
    category: "organizational",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Operational Resilience",
    implementationGuidance:
      "1. Implement COSO Internal Control Framework for digital asset operations. 2. Identify key controls for custody, trading, settlement, and valuation processes. 3. Conduct control effectiveness testing (design and operating effectiveness). 4. Document control deficiencies and implement remediation plans. 5. Report internal control assessment results to management and audit committee. 6. Coordinate internal control testing with external auditors for digital asset activities.",
    testingProcedure:
      "Review internal control testing program for digital asset operations. Verify control deficiency tracking and remediation progress.",
    evidenceRequired: [
      "Internal control framework documentation",
      "Key control inventory for digital assets",
      "Control effectiveness testing results",
      "Deficiency remediation records",
      "Management and audit committee reports",
    ],
  },
  {
    id: "occ-ssda-019",
    name: "Regulatory Reporting for Digital Assets",
    description:
      "Ensure accurate and timely regulatory reporting for digital asset activities including Call Report, CCAR/DFAST, and any digital asset-specific reporting requirements",
    category: "organizational",
    priority: "high",
    framework: "OCC Safety & Soundness DA",
    domain: "Operational Resilience",
    implementationGuidance:
      "1. Identify all regulatory reporting obligations related to digital asset activities. 2. Implement data aggregation for digital asset activity metrics and exposures. 3. Ensure proper accounting classification and treatment for digital assets. 4. Prepare digital asset disclosures for SEC filings (10-K, 10-Q) if applicable. 5. Respond to regulatory inquiries and ad-hoc information requests. 6. Monitor evolving regulatory reporting requirements for digital assets.",
    testingProcedure:
      "Review regulatory report accuracy for digital asset activity disclosures. Verify data aggregation completeness and accounting treatment compliance.",
    evidenceRequired: [
      "Regulatory reporting inventory for digital assets",
      "Data aggregation procedures",
      "Accounting treatment documentation",
      "Regulatory filing excerpts",
      "Information request response records",
    ],
  },
  {
    id: "occ-ssda-020",
    name: "Board and Senior Management Oversight",
    description:
      "Ensure board of directors and senior management provide effective oversight of digital asset activities commensurate with the nature, scope, and risk of such activities",
    category: "organizational",
    priority: "critical",
    framework: "OCC Safety & Soundness DA",
    domain: "Incident Management",
    implementationGuidance:
      "1. Establish board-level governance structure for digital asset strategy and risk oversight. 2. Provide regular reporting to board on digital asset activity performance and risk. 3. Ensure senior management with digital asset expertise oversees day-to-day operations. 4. Define management authority levels for digital asset decisions and exposure limits. 5. Implement management information systems for digital asset performance monitoring. 6. Conduct annual board assessment of digital asset strategy and risk management effectiveness.",
    testingProcedure:
      "Review board and senior management governance structure for digital assets. Verify reporting quality, frequency, and board challenge function for digital asset decisions.",
    evidenceRequired: [
      "Board governance structure for digital assets",
      "Board reporting packages",
      "Senior management oversight documentation",
      "Authority level documentation",
      "Annual strategy and risk assessment",
    ],
  },
];

// ============================================
// SUMMARY EXPORTS
// ============================================

export const OCC_BANKING_CONTROL_SUMMARY = {
  "NIST-800-57": NIST_800_57_CONTROLS.length,
  "OCC-IL": OCC_INTERPRETIVE_LETTER_CONTROLS.length,
  "OCC-CFR9": CFR_PART_9_CONTROLS.length,
  "OCC-Custody-HB": OCC_CUSTODY_HANDBOOK_CONTROLS.length,
  "OCC-Heightened": OCC_HEIGHTENED_STANDARDS_CONTROLS.length,
  "US-Consumer": US_CONSUMER_COMPLIANCE_CONTROLS.length,
  "OCC-SSDA": OCC_SAFETY_SOUNDNESS_DA_CONTROLS.length,
};

export const ALL_OCC_BANKING_CONTROLS: ComplianceControl[] = [
  ...NIST_800_57_CONTROLS,
  ...OCC_INTERPRETIVE_LETTER_CONTROLS,
  ...CFR_PART_9_CONTROLS,
  ...OCC_CUSTODY_HANDBOOK_CONTROLS,
  ...OCC_HEIGHTENED_STANDARDS_CONTROLS,
  ...US_CONSUMER_COMPLIANCE_CONTROLS,
  ...OCC_SAFETY_SOUNDNESS_DA_CONTROLS,
];
