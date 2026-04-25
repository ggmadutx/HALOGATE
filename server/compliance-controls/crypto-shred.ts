import { ControlDefinition } from "./types";

export const CRYPTO_SHRED_CONTROLS: ControlDefinition[] = [
  // DEK Lifecycle Management
  {
    id: "CS-DEK-1",
    name: "DEK Generation Standards",
    description:
      "Generate Data Encryption Keys using FIPS 140-2 Level 3 compliant random number generators with minimum 256-bit key length for AES encryption.",
    objective: "Ensure cryptographic strength of encryption keys used for data protection.",
    category: "technical",
    domain: "DEK Lifecycle Management",
    ref: "NIST SP 800-133",
  },
  {
    id: "CS-DEK-2",
    name: "DEK Rotation Policy",
    description:
      "Implement automated DEK rotation on defined schedule (maximum 1 year) with re-encryption of protected data using new keys.",
    objective: "Limit exposure window and cryptographic wear on encryption keys.",
    category: "technical",
    domain: "DEK Lifecycle Management",
    ref: "NIST SP 800-57",
  },
  {
    id: "CS-DEK-3",
    name: "DEK Version Tracking",
    description:
      "Maintain comprehensive version tracking for all DEKs including creation date, rotation history, and associated data records.",
    objective: "Enable precise identification of data encrypted with specific key versions.",
    category: "technical",
    domain: "DEK Lifecycle Management",
    ref: "Best Practice",
  },
  {
    id: "CS-DEK-4",
    name: "DEK Access Control",
    description:
      "Implement strict access controls for DEKs with role-based permissions, multi-party authorization for sensitive operations, and complete access logging.",
    objective: "Prevent unauthorized access to encryption keys.",
    category: "technical",
    domain: "DEK Lifecycle Management",
    ref: "ISO 27001 A.10.1",
  },
  {
    id: "CS-DEK-5",
    name: "DEK Destruction Procedures",
    description:
      "Implement cryptographic key destruction procedures ensuring complete and irreversible deletion from all storage locations including backup systems.",
    objective: "Enable crypto-shredding by permanently destroying encryption keys.",
    category: "technical",
    domain: "DEK Lifecycle Management",
    ref: "NIST SP 800-88",
  },
  {
    id: "CS-DEK-6",
    name: "Key Escrow Prevention",
    description:
      "Prohibit key escrow arrangements that could enable recovery of destroyed keys, with documented policies and technical controls.",
    objective: "Ensure crypto-shredding provides true irreversible data destruction.",
    category: "organizational",
    domain: "DEK Lifecycle Management",
    ref: "Best Practice",
  },

  // HSM Integration Requirements
  {
    id: "CS-HSM-1",
    name: "HSM Key Storage",
    description:
      "Store all Key Encryption Keys (KEKs) in FIPS 140-2 Level 3 or higher certified Hardware Security Modules.",
    objective: "Provide tamper-resistant protection for master encryption keys.",
    category: "technical",
    domain: "HSM Integration",
    ref: "FIPS 140-2",
  },
  {
    id: "CS-HSM-2",
    name: "HSM Cluster Configuration",
    description:
      "Deploy HSMs in clustered configuration with geographic distribution and automatic failover for high availability.",
    objective: "Ensure continuous availability of cryptographic services.",
    category: "technical",
    domain: "HSM Integration",
    ref: "Best Practice",
  },
  {
    id: "CS-HSM-3",
    name: "HSM Access Authentication",
    description:
      "Implement multi-factor authentication for HSM administrative access with hardware tokens and M-of-N quorum requirements for sensitive operations.",
    objective: "Prevent unauthorized access to HSM management functions.",
    category: "technical",
    domain: "HSM Integration",
    ref: "PCI-DSS 3.5",
  },
  {
    id: "CS-HSM-4",
    name: "HSM Audit Logging",
    description:
      "Enable comprehensive HSM audit logging capturing all cryptographic operations, administrative actions, and access attempts with tamper-evident storage.",
    objective: "Maintain complete audit trail of key management activities.",
    category: "technical",
    domain: "HSM Integration",
    ref: "SOC 2 CC6.1",
  },
  {
    id: "CS-HSM-5",
    name: "Cloud HSM Security",
    description:
      "When using cloud HSM services (AWS CloudHSM, Azure Dedicated HSM, GCP Cloud HSM), implement customer-managed keys with no vendor access.",
    objective: "Maintain key sovereignty when using cloud-based HSM services.",
    category: "technical",
    domain: "HSM Integration",
    ref: "Cloud Security Alliance",
  },

  // Erasure Verification and Proof Generation
  {
    id: "CS-VERIFY-1",
    name: "Key Destruction Verification",
    description:
      "Implement automated verification that DEKs have been securely destroyed across all storage locations including primary, backup, and replicated systems.",
    objective: "Confirm complete and irreversible key destruction.",
    category: "technical",
    domain: "Erasure Verification",
    ref: "NIST SP 800-88",
  },
  {
    id: "CS-VERIFY-2",
    name: "Cryptographic Erasure Certificate",
    description:
      "Generate cryptographic erasure certificates containing hash of destroyed key metadata, destruction timestamp, and operator attestation.",
    objective: "Provide verifiable proof of crypto-shredding completion.",
    category: "technical",
    domain: "Erasure Verification",
    ref: "GDPR Art. 17",
  },
  {
    id: "CS-VERIFY-3",
    name: "Third-Party Attestation",
    description:
      "Obtain independent third-party attestation of crypto-shredding procedures during SOC 2 or ISO 27001 audits.",
    objective: "Provide external validation of erasure control effectiveness.",
    category: "organizational",
    domain: "Erasure Verification",
    ref: "SOC 2 Type II",
  },
  {
    id: "CS-VERIFY-4",
    name: "Data Inaccessibility Testing",
    description:
      "Perform periodic testing to verify that data protected by destroyed keys is cryptographically inaccessible through any recovery method.",
    objective: "Validate effectiveness of crypto-shredding implementation.",
    category: "technical",
    domain: "Erasure Verification",
    ref: "Best Practice",
  },
  {
    id: "CS-VERIFY-5",
    name: "Destruction Witness Requirements",
    description:
      "Require dual-control witness attestation for destruction of keys protecting highly sensitive data categories.",
    objective: "Ensure proper authorization and accountability for critical erasure operations.",
    category: "organizational",
    domain: "Erasure Verification",
    ref: "ISO 27001 A.8.3.2",
  },

  // Blockchain Data Destruction Protocols
  {
    id: "CS-CHAIN-1",
    name: "On-Chain Data Minimization",
    description:
      "Implement data architecture ensuring only encrypted references or hashes are stored on-chain, with PII maintained in off-chain erasable storage.",
    objective: "Enable effective data deletion despite blockchain immutability.",
    category: "technical",
    domain: "Blockchain Data Destruction",
    ref: "Privacy by Design",
  },
  {
    id: "CS-CHAIN-2",
    name: "Linkability Table Encryption",
    description:
      "Encrypt wallet-to-identity linkability tables with per-user DEKs enabling individual data subject erasure through key destruction.",
    objective: "Enable GDPR-compliant erasure of identity linkages.",
    category: "technical",
    domain: "Blockchain Data Destruction",
    ref: "GDPR Art. 17",
  },
  {
    id: "CS-CHAIN-3",
    name: "Smart Contract Data Patterns",
    description:
      "Design smart contracts to store only cryptographic commitments with encrypted underlying data in off-chain storage subject to crypto-shredding.",
    objective: "Maintain smart contract functionality while enabling data erasure.",
    category: "technical",
    domain: "Blockchain Data Destruction",
    ref: "Best Practice",
  },
  {
    id: "CS-CHAIN-4",
    name: "IPFS/Arweave Removal Procedures",
    description:
      "Implement procedures for requesting content removal from IPFS pinning services and document limitations of permanent storage protocols.",
    objective: "Address data stored on decentralized storage networks.",
    category: "organizational",
    domain: "Blockchain Data Destruction",
    ref: "Best Practice",
  },
  {
    id: "CS-CHAIN-5",
    name: "Transaction Metadata Protection",
    description:
      "Encrypt transaction metadata stored off-chain with sheddable keys, enabling destruction of contextual information while preserving transaction validity.",
    objective: "Enable erasure of transaction context and metadata.",
    category: "technical",
    domain: "Blockchain Data Destruction",
    ref: "GDPR Art. 17",
  },
  {
    id: "CS-CHAIN-6",
    name: "Zero-Knowledge Proof Integration",
    description:
      "Implement zero-knowledge proof systems for on-chain verification of off-chain data that can be subsequently destroyed.",
    objective: "Enable verifiable computation without persistent data exposure.",
    category: "technical",
    domain: "Blockchain Data Destruction",
    ref: "Privacy Enhancing Tech",
  },

  // Operational Controls
  {
    id: "CS-OPS-1",
    name: "Crypto-Shredding Request Workflow",
    description:
      "Implement formal workflow for crypto-shredding requests including authorization approval, execution verification, and certificate generation.",
    objective: "Ensure controlled and auditable crypto-shredding operations.",
    category: "organizational",
    domain: "Operational Controls",
    ref: "GDPR Art. 17",
  },
  {
    id: "CS-OPS-2",
    name: "Data Subject Key Mapping",
    description:
      "Maintain mapping between data subjects and associated DEKs to enable targeted crypto-shredding for individual erasure requests.",
    objective: "Enable granular data subject erasure through key destruction.",
    category: "technical",
    domain: "Operational Controls",
    ref: "GDPR Art. 17",
  },
  {
    id: "CS-OPS-3",
    name: "Backup Key Synchronization",
    description:
      "Ensure crypto-shredding operations propagate to all backup systems with verification that backup copies cannot recover destroyed keys.",
    objective: "Prevent data recovery from backup systems after crypto-shredding.",
    category: "technical",
    domain: "Operational Controls",
    ref: "ISO 27001 A.12.3",
  },

  // Additional Key Management Controls
  {
    id: "CS-DEK-7",
    name: "Key Derivation Function Standards",
    description:
      "Use approved key derivation functions (HKDF, PBKDF2) with appropriate iteration counts for deriving encryption keys from master secrets.",
    objective: "Ensure cryptographic strength of derived encryption keys.",
    category: "technical",
    domain: "DEK Lifecycle Management",
    ref: "NIST SP 800-132",
  },
  {
    id: "CS-DEK-8",
    name: "Key Material Zeroization",
    description:
      "Implement secure memory zeroization for key material after use, preventing recovery from process memory or swap space.",
    objective: "Prevent key extraction from volatile memory after operations complete.",
    category: "technical",
    domain: "DEK Lifecycle Management",
    ref: "FIPS 140-2",
  },
  {
    id: "CS-DEK-9",
    name: "Multi-Region Key Replication",
    description:
      "Implement secure key replication across geographic regions with encryption in transit and coordinated destruction capabilities.",
    objective: "Enable geo-distributed crypto-shredding while maintaining key availability.",
    category: "technical",
    domain: "DEK Lifecycle Management",
    ref: "Best Practice",
  },

  // Additional Verification Procedures
  {
    id: "CS-VERIFY-6",
    name: "Cryptographic Proof of Deletion",
    description:
      "Generate cryptographic proofs demonstrating key destruction including Merkle tree commitments of destroyed key identifiers.",
    objective: "Provide mathematically verifiable evidence of crypto-shredding completion.",
    category: "technical",
    domain: "Erasure Verification",
    ref: "Best Practice",
  },
  {
    id: "CS-VERIFY-7",
    name: "Automated Compliance Reporting",
    description:
      "Generate automated compliance reports detailing crypto-shredding activities, success rates, and any failed operations requiring remediation.",
    objective: "Maintain ongoing visibility into crypto-shredding compliance posture.",
    category: "organizational",
    domain: "Erasure Verification",
    ref: "GDPR Art. 30",
  },
  {
    id: "CS-VERIFY-8",
    name: "Data Recovery Attempt Logging",
    description:
      "Log and alert on any attempts to access or recover data protected by destroyed keys as potential security incidents.",
    objective: "Detect unauthorized attempts to circumvent crypto-shredding.",
    category: "technical",
    domain: "Erasure Verification",
    ref: "SOC 2 CC7.2",
  },

  // Additional Audit Trail Requirements
  {
    id: "CS-AUDIT-1",
    name: "Immutable Destruction Ledger",
    description:
      "Maintain append-only, cryptographically signed ledger of all key destruction events with tamper-evident storage.",
    objective: "Provide immutable audit trail of crypto-shredding operations.",
    category: "technical",
    domain: "Audit Trail Requirements",
    ref: "Best Practice",
  },
  {
    id: "CS-AUDIT-2",
    name: "Chain of Custody Documentation",
    description:
      "Document complete chain of custody for key destruction including authorization, execution, verification, and attestation steps.",
    objective: "Demonstrate proper process execution for regulatory examination.",
    category: "organizational",
    domain: "Audit Trail Requirements",
    ref: "ISO 27001 A.8.3.2",
  },
  {
    id: "CS-AUDIT-3",
    name: "Retention Period Compliance Tracking",
    description:
      "Track data retention periods and automatically trigger crypto-shredding workflows when retention requirements expire.",
    objective: "Ensure timely data destruction in compliance with retention policies.",
    category: "technical",
    domain: "Audit Trail Requirements",
    ref: "GDPR Art. 17",
  },
  {
    id: "CS-AUDIT-4",
    name: "Regulatory Request Correlation",
    description:
      "Correlate crypto-shredding operations with originating regulatory requests (DSAR, court orders) with full traceability.",
    objective: "Demonstrate responsiveness to regulatory data deletion requirements.",
    category: "organizational",
    domain: "Audit Trail Requirements",
    ref: "GDPR Art. 17",
  },
];
