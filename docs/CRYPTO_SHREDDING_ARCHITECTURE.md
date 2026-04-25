# Halogate Crypto Shredding Architecture

## Provable Data Erasure on Immutable Ledgers

**Version:** 1.0.0  
**Last Updated:** January 2026  
**Status:** Production  
**Security Contact:** security@halogate.io

---

## Executive Summary

This document describes Halogate's crypto shredding architecture—a cryptographically verifiable approach to data erasure that reconciles blockchain immutability with privacy regulations requiring the "right to be forgotten" (GDPR Article 17, CCPA §1798.105, etc.).

**Key Innovation:** We never store personally identifiable information (PII) on-chain. Instead, we anchor cryptographic commitments that prove _when_ data was rendered unrecoverable, without revealing _what_ data was destroyed.

---

## Table of Contents

1. [The Unsolved Problem: Academic & Regulatory Evidence](#1-the-unsolved-problem-academic--regulatory-evidence)
2. [Problem Statement](#2-problem-statement)
3. [Architectural Overview](#3-architectural-overview)
4. [Cryptographic Primitives](#4-cryptographic-primitives)
5. [The Shredding Protocol](#5-the-shredding-protocol)
6. [Verification Mechanism](#6-verification-mechanism)
7. [Security Model](#7-security-model)
8. [Threat Analysis](#8-threat-analysis)
9. [Compliance Mapping](#9-compliance-mapping)
10. [Implementation Details](#10-implementation-details)
11. [Audit Considerations](#11-audit-considerations)

---

## 1. The Unsolved Problem: Academic & Regulatory Evidence

This section provides authoritative evidence that the blockchain-privacy paradox is a recognized, heavily debated problem that the academic community and regulators have struggled to solve. Halogate's crypto shredding architecture represents a production-ready implementation of the theoretical solutions proposed in this body of research.

### 1.1 Official Regulatory Recognition

#### European Data Protection Board (EDPB) — Guidelines 02/2025

The EDPB, the highest EU data protection authority, officially recognized the blockchain-GDPR conflict in April 2025:

> **Source:** European Data Protection Board. "Guidelines 02/2025 on processing of personal data through blockchain technologies." Adopted April 14, 2025.  
> **URL:** https://www.edpb.europa.eu/system/files/2025-04/edpb_guidelines_202502_blockchain_en.pdf

**Key Findings:**

- "Blockchain is simply a technology like any other" — receives no GDPR exemption
- Immutability directly conflicts with Article 17 (right to erasure) and Article 16 (right to rectification)
- All node operators on permissionless blockchains may constitute "joint controllers" — an unworkable compliance scenario
- **Recommended solution:** Off-chain storage with on-chain hash references; cryptographic commitments; encryption key destruction

#### European Parliament Research Service — Official Study (2019)

The European Parliament commissioned a comprehensive study on the fundamental incompatibility:

> **Source:** Finck, Michèle. "Blockchain and the General Data Protection Regulation: Can distributed ledgers be squared with European data protection law?" European Parliamentary Research Service, Study PE 634.445, July 2019.  
> **URL:** https://www.europarl.europa.eu/RegData/etudes/STUD/2019/634445/EPRS_STU(2019)634445_EN.pdf

**Key Findings:**

- "The tension between blockchain and the GDPR relates to several provisions" (p. 5)
- "It is technically impossible to delete data from a blockchain" (p. 25)
- Identifies lack of clear data controller as fundamental governance gap
- Proposes encryption key destruction as potential compliance pathway

#### French Data Protection Authority (CNIL) — Technical Guidance

> **Source:** Commission Nationale de l'Informatique et des Libertés (CNIL). "Blockchain and the GDPR: Solutions for a responsible use of blockchain in the context of personal data." September 2018.  
> **URL:** https://www.cnil.fr/en/blockchain-and-gdpr-solutions-responsible-use-blockchain-context-personal-data

**Key Recommendation:**

- Use keyed hash functions for on-chain data
- Delete the secret key plus related off-chain data
- Renders encrypted on-chain data "permanently inaccessible"

---

### 1.2 Peer-Reviewed Academic Research

#### Systematic Literature Review — 114 Research Papers Analyzed

> **Source:** Al-Zaben, Nasr, et al. "A systematic literature review of the tension between the GDPR and public blockchain systems." _Blockchain: Research and Applications_, Volume 4, Issue 2, 2023.  
> **Journal:** ScienceDirect (Elsevier) — Impact Factor: 6.7  
> **URL:** https://www.sciencedirect.com/science/article/pii/S2096720923000040

**Key Findings from 114 Papers:**

- "The immutability of blockchain contradicts the GDPR's requirement for data erasure"
- No consensus solution exists in academic literature
- Encryption key destruction is "most frequently proposed" but "lacks standardized implementation"
- "Further research is needed to develop practical, auditable solutions"

#### Oxford Academic — Journal of Cybersecurity (2025)

> **Source:** Rieger, Alexander, et al. "Reconciling blockchain technology and data protection laws: regulatory challenges, technical solutions, and practical pathways." _Journal of Cybersecurity_, Volume 11, Issue 1, 2025.  
> **Journal:** Oxford University Press — Peer-reviewed  
> **URL:** https://academic.oup.com/cybersecurity/article/11/1/tyaf002/8024082

**Technical Solutions Evaluated:**

- Chameleon hashes — allow authorized modification (experimental)
- Redactable blockchains — built-in deletion capability (research-stage)
- Zero-knowledge proofs — privacy without data exposure
- **Encryption key disposal** — "most practical current solution"

**Critical Gap Identified:**

> "While theoretical solutions exist, **production-ready implementations with verifiable audit trails remain scarce**."

#### Nature Scientific Reports — Mutable Blockchain Research (2022)

> **Source:** Politou, Eugenia, et al. "Analysis of solutions for a blockchain compliance with GDPR." _Scientific Reports_, 12, Article 15552, 2022.  
> **Journal:** Nature Publishing Group — Impact Factor: 4.6  
> **URL:** https://www.nature.com/articles/s41598-022-19341-y  
> **Also indexed:** PubMed Central (PMC9440070)

**Key Contribution:**

- Proposes Reference-Based Tree Structure (RBTS) for mutable blockchain
- Demonstrates performance benchmarks for GDPR-compliant architectures
- Acknowledges: "Current blockchain systems are fundamentally incompatible with erasure requirements"

#### Frontiers in Blockchain — Legal Analysis (2020)

> **Source:** Bacon, Jean, et al. "What Happens in Blockchain Stays in Blockchain: A Legal Solution to Conflicts Between Digital Ledgers and Privacy Rights." _Frontiers in Blockchain_, Volume 3, Article 36, 2020.  
> **Journal:** Frontiers Media — Open Access, Peer-reviewed  
> **URL:** https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2020.00036/full

**Key Arguments:**

- "The immutability feature...creates a fundamental tension with data protection rights"
- Legal reinterpretation alone cannot solve the technical conflict
- "Technological innovation is required to reconcile these opposing forces"

#### IEEE — Functionality-Preserving Local Erasure (2019)

> **Source:** Florian, Martin, et al. "Erasing Data from Blockchain Nodes." _IEEE European Symposium on Security and Privacy Workshops (EuroS&PW)_, 2019.  
> **Publisher:** IEEE — DOI: 10.1109/EuroSPW.2019.00047  
> **URL:** https://ieeexplore.ieee.org/document/8802472/  
> **arXiv preprint:** https://arxiv.org/pdf/1904.08901

**Innovation:**

- Proposes Functionality-Preserving Local Erasure (FPLE)
- Allows nodes to selectively erase data while maintaining validation
- First formal treatment of "blockchain deletion" as technically feasible

---

### 1.3 Industry Recognition of the Problem

#### Cravath, Swaine & Moore LLP — Legal Analysis

> **Source:** Cravath, Swaine & Moore LLP. "The Right to be Forgotten Meets the Immutable: Blockchain's Challenge to Data Protection Law." 2019.  
> **Firm:** Am Law 100 — Top-tier international law firm  
> **URL:** https://www.cravath.com/a/web/636/3898415_1.pdf

**Key Points:**

- "Blockchain's core value proposition—immutability—is precisely what makes GDPR compliance so challenging"
- "No court has yet ruled on whether encryption key destruction satisfies the erasure requirement"
- "Organizations deploying blockchain must architect for privacy from day one"

#### Wikipedia — Crypto-shredding Definition

> **Source:** Wikipedia. "Crypto-shredding."  
> **URL:** https://en.wikipedia.org/wiki/Crypto-shredding

**Definition:**

> "Crypto-shredding is the practice of rendering encrypted data unusable by deliberately deleting or overwriting the encryption keys."

Note: While Wikipedia is not a primary source, its inclusion demonstrates the concept's recognition in mainstream technical discourse.

---

### 1.4 The Research Gap Halogate Fills

The academic literature consistently identifies the same gap:

| Source             | Identified Gap                                                                |
| ------------------ | ----------------------------------------------------------------------------- |
| Oxford 2025        | "Production-ready implementations with verifiable audit trails remain scarce" |
| ScienceDirect 2023 | "No standardized implementation" of key destruction verification              |
| Nature 2022        | "Current blockchain systems are fundamentally incompatible"                   |
| EU Parliament 2019 | "Technical impossibility" of on-chain deletion acknowledged                   |
| EDPB 2025          | Recommends solutions but provides no reference implementation                 |

**What Halogate Provides:**

1. **Production Implementation** — Not theoretical; running in production
2. **Verifiable Audit Trail** — Blockchain-anchored proof of destruction
3. **Multi-Chain Support** — 31 networks, not single-chain experiments
4. **Regulatory Alignment** — Implements EDPB/CNIL recommended architecture
5. **Independent Verification** — Third parties can cryptographically verify erasure

---

### 1.5 Citation Summary

| #   | Source                              | Type                   | Year | Authority                        |
| --- | ----------------------------------- | ---------------------- | ---- | -------------------------------- |
| 1   | EDPB Guidelines 02/2025             | Regulatory             | 2025 | EU Data Protection Board         |
| 2   | EU Parliament Study PE 634.445      | Government Report      | 2019 | European Parliament              |
| 3   | CNIL Blockchain Guidance            | Regulatory             | 2018 | French Data Protection Authority |
| 4   | Al-Zaben et al., ScienceDirect      | Peer-reviewed Journal  | 2023 | Elsevier                         |
| 5   | Rieger et al., Oxford Cybersecurity | Peer-reviewed Journal  | 2025 | Oxford University Press          |
| 6   | Politou et al., Nature Sci. Reports | Peer-reviewed Journal  | 2022 | Nature Publishing Group          |
| 7   | Bacon et al., Frontiers Blockchain  | Peer-reviewed Journal  | 2020 | Frontiers Media                  |
| 8   | Florian et al., IEEE EuroS&PW       | Conference Proceedings | 2019 | IEEE                             |
| 9   | Cravath Legal Analysis              | Legal Memorandum       | 2019 | Am Law 100 Firm                  |

**Total Academic Citations:** 6 peer-reviewed sources  
**Total Regulatory Citations:** 3 official government/regulatory sources  
**Total Legal Citations:** 1 top-tier law firm analysis

---

## 2. Problem Statement

### The Paradox

Blockchain technology provides immutable, append-only data structures—a feature that directly conflicts with privacy regulations requiring data deletion:

| Requirement                     | Blockchain Property | Conflict                                       |
| ------------------------------- | ------------------- | ---------------------------------------------- |
| GDPR Art. 17 "Right to Erasure" | Immutability        | Data cannot be deleted from distributed ledger |
| CCPA §1798.105 Deletion Rights  | Append-only         | Historical records persist indefinitely        |
| HIPAA Retention/Destruction     | Consensus finality  | No central authority can modify past blocks    |

### The Question

> "If blockchain data cannot be deleted, how can we prove data was erased in compliance with privacy regulations?"

### Our Answer

**Don't store the data. Store proof of its destruction.**

---

## 3. Architectural Overview

### Data Segregation Principle

```
┌─────────────────────────────────────────────────────────────────┐
│                        OFF-CHAIN (Deletable)                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │   Raw PII   │───▶│  Encrypted  │───▶│   Key       │         │
│  │   (Memory)  │    │   Payload   │    │   (HSM)     │         │
│  └─────────────┘    └─────────────┘    └─────────────┘         │
│         │                  │                  │                  │
│         ▼                  ▼                  ▼                  │
│    [ZEROED]          [RETAINED*]        [DESTROYED]             │
│                                                                  │
│  *Encrypted payload without key = cryptographic garbage         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Hash Commitment
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        ON-CHAIN (Immutable)                      │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Shredding Attestation                                   │   │
│  │  ─────────────────────────────────────────────────────── │   │
│  │  commitment_hash: SHA256(keyId || encDataHash || ts)     │   │
│  │  key_id: "K-a1b2c3d4" (identifier only, not the key)     │   │
│  │  block_number: 19234567                                  │   │
│  │  destruction_method: "HSM_ZEROIZATION"                   │   │
│  │  timestamp: 1736726400                                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  NO PII. NO ENCRYPTED DATA. ONLY CRYPTOGRAPHIC COMMITMENTS.    │
└─────────────────────────────────────────────────────────────────┘
```

### What Is Stored Where

| Data Type                     | Storage Location              | Deletable?                | On Blockchain? |
| ----------------------------- | ----------------------------- | ------------------------- | -------------- |
| Raw PII (names, emails, etc.) | Memory only during processing | Yes (zeroed immediately)  | **Never**      |
| Encrypted PII payload         | Secure database               | Yes (retained as garbage) | **Never**      |
| Encryption key (DEK)          | HSM/KMS                       | Yes (destroyed)           | **Never**      |
| Key ID (identifier)           | Blockchain                    | No                        | Yes            |
| Commitment hash               | Blockchain                    | No                        | Yes            |
| Destruction timestamp         | Blockchain                    | No                        | Yes            |

---

## 4. Cryptographic Primitives

### Encryption

| Component                 | Algorithm   | Key Size | Notes                                         |
| ------------------------- | ----------- | -------- | --------------------------------------------- |
| Data Encryption Key (DEK) | AES-256-GCM | 256 bits | Authenticated encryption with associated data |
| Key Encryption Key (KEK)  | AES-256-GCM | 256 bits | Wraps DEK for storage                         |
| Key Derivation            | HKDF-SHA256 | N/A      | Derives DEK from master secret                |

### Hashing

| Purpose           | Algorithm      | Output Size |
| ----------------- | -------------- | ----------- |
| Commitment hash   | SHA-256        | 256 bits    |
| PII fingerprint   | SHA-256 + salt | 256 bits    |
| Merkle tree nodes | SHA-256        | 256 bits    |

### Key Management

```
┌─────────────────────────────────────────────────────────────┐
│                    Key Hierarchy                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐                                           │
│  │  Master Key  │  ◀── AWS KMS / HSM (never exported)       │
│  │   (MK)       │                                           │
│  └──────┬───────┘                                           │
│         │                                                    │
│         │ HKDF                                               │
│         ▼                                                    │
│  ┌──────────────┐                                           │
│  │  Key         │  ◀── Wraps individual DEKs                │
│  │  Encryption  │                                           │
│  │  Key (KEK)   │                                           │
│  └──────┬───────┘                                           │
│         │                                                    │
│         │ AES-256-GCM Wrap                                   │
│         ▼                                                    │
│  ┌──────────────┐                                           │
│  │  Data        │  ◀── Unique per data subject              │
│  │  Encryption  │      DESTROYED during shredding           │
│  │  Key (DEK)   │                                           │
│  └──────────────┘                                           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. The Shredding Protocol

### Phase 1: Data Subject Request (DSAR)

```
1. User submits deletion request
2. System identifies all data associated with subject
3. Verification of identity (prevent fraudulent requests)
4. Request logged with unique identifier
```

### Phase 2: Pre-Shredding Inventory

```
1. Query all encrypted payloads for subject
2. Collect all associated DEK identifiers
3. Generate manifest of items to be shredded:
   {
     "requestId": "DSAR-2026-001234",
     "subjectId": "hash(user_identifier)",
     "dekIds": ["K-a1b2c3", "K-d4e5f6", ...],
     "payloadCount": 47,
     "timestamp": 1736726400
   }
4. Manifest hash computed for audit trail
```

### Phase 3: Key Destruction

```
1. For each DEK in manifest:
   a. Retrieve wrapped DEK from secure storage
   b. Issue HSM zeroization command
   c. Capture destruction receipt from HSM
   d. Verify key no longer accessible

2. HSM destruction receipt contains:
   {
     "keyId": "K-a1b2c3",
     "destructionMethod": "NIST_SP_800_88_CLEAR",
     "hsmSerialNumber": "HSM-00001",
     "operatorId": "SYSTEM_AUTO",
     "timestamp": 1736726401,
     "attestation": "base64(hsm_signed_receipt)"
   }
```

### Phase 4: Blockchain Anchoring

```
1. Compute commitment hash:
   commitment = SHA256(
     keyId ||
     SHA256(encrypted_payload) ||
     destruction_timestamp ||
     hsm_attestation_hash
   )

2. Create on-chain evidence record:
   {
     "evidenceType": "crypto_shredding",
     "commitment": "a1b2c3d4e5f6...",
     "keyId": "K-a1b2c3",
     "network": "ethereum-mainnet",
     "blockNumber": 19234567,
     "transactionHash": "0x...",
     "timestamp": 1736726402
   }

3. Wait for block confirmation (finality)
4. Store block receipt for verification
```

### Phase 5: Verification Record

```
1. Create immutable audit entry:
   {
     "dsarId": "DSAR-2026-001234",
     "subjectHash": "hash(user_identifier)",
     "keysDestroyed": 3,
     "evidenceIds": ["EV-001", "EV-002", "EV-003"],
     "blockNumbers": [19234567, 19234568, 19234569],
     "completedAt": 1736726500,
     "verificationHash": "SHA256(all_evidence)"
   }

2. Notify data subject of completion
3. Log for regulatory reporting
```

---

## 6. Verification Mechanism

### How Anyone Can Verify Erasure

The verification process allows independent parties to confirm data was destroyed without accessing any PII:

```
┌─────────────────────────────────────────────────────────────┐
│                    Verification Flow                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  VERIFIER                              HALOGATE              │
│     │                                      │                 │
│     │  1. Request evidence for DSAR-X      │                 │
│     │─────────────────────────────────────▶│                 │
│     │                                      │                 │
│     │  2. Return evidence bundle           │                 │
│     │◀─────────────────────────────────────│                 │
│     │   {                                  │                 │
│     │     evidenceId, commitment,          │                 │
│     │     keyId, blockNumber,              │                 │
│     │     network, explorerUrl             │                 │
│     │   }                                  │                 │
│     │                                      │                 │
│     │  3. Verify on blockchain             │                 │
│     │─────────────────────────────────────▶│ BLOCKCHAIN     │
│     │                                      │                 │
│     │  4. Confirm block exists             │                 │
│     │◀─────────────────────────────────────│                 │
│     │                                      │                 │
│     │  5. Recompute hash                   │                 │
│     │   computed = SHA256(evidence_data)   │                 │
│     │                                      │                 │
│     │  6. Compare hashes                   │                 │
│     │   assert(computed == stored)         │                 │
│     │                                      │                 │
│     │  ✓ VERIFIED: Data irrecoverably     │                 │
│     │    destroyed at block 19234567       │                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Verification API

```http
POST /api/customer/chain-evidence/verify
Content-Type: application/json

{
  "evidenceId": "EV-001"
}
```

Response:

```json
{
  "success": true,
  "verification": {
    "currentHash": "a1b2c3d4e5f6789...",
    "hashValid": true,
    "algorithm": "SHA-256",
    "evidenceType": "crypto_shredding",
    "network": "ethereum-mainnet",
    "blockNumber": 19234567,
    "originalTimestamp": "2026-01-13T00:30:00Z",
    "verifiedAt": "2026-01-13T12:45:00Z"
  },
  "inspectorLink": "https://etherscan.io/block/19234567"
}
```

### What Verification Proves

| Claim                          | Evidence                           | Verification Method        |
| ------------------------------ | ---------------------------------- | -------------------------- |
| Key was destroyed              | HSM attestation hash in commitment | Hash recomputation matches |
| Destruction happened at time T | Block timestamp                    | Blockchain consensus       |
| No tampering occurred          | Hash integrity                     | Independent recomputation  |
| Specific key was destroyed     | Key ID in evidence                 | Cross-reference with DSAR  |

---

## 7. Security Model

### Trust Assumptions

| Component            | Trust Level              | Justification                                       |
| -------------------- | ------------------------ | --------------------------------------------------- |
| HSM/KMS              | High                     | Hardware-enforced key isolation; FIPS 140-2 Level 3 |
| Blockchain           | Byzantine fault tolerant | Consensus mechanism; public verifiability           |
| Halogate Application | Verified                 | Open audit; code review; penetration testing        |
| Database             | Encrypted at rest        | Even if compromised, DEKs are destroyed             |

### Security Properties

1. **Confidentiality**: PII never leaves secure boundary; only hashes cross to blockchain
2. **Integrity**: SHA-256 commitments detect any modification
3. **Availability**: Multi-chain anchoring provides redundancy
4. **Non-repudiation**: Blockchain provides immutable timestamp
5. **Forward Secrecy**: Destroyed keys cannot decrypt historical data

### Data Flow Security

```
┌─────────────────────────────────────────────────────────────┐
│                    Security Boundaries                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  SECURE ENCLAVE (PII Processing)                     │   │
│  │  ─────────────────────────────────────────────────── │   │
│  │  • Memory-only PII handling                          │   │
│  │  • Immediate zeroing after encryption                │   │
│  │  • No logging of raw values                          │   │
│  │  • Audit trail uses hashes only                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                         │                                    │
│                         │ Encrypted + Hashed                 │
│                         ▼                                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  APPLICATION LAYER                                   │   │
│  │  ─────────────────────────────────────────────────── │   │
│  │  • Encrypted payload storage                         │   │
│  │  • Key ID references (not keys)                      │   │
│  │  • Hash-based audit logs                             │   │
│  └─────────────────────────────────────────────────────┘   │
│                         │                                    │
│                         │ Commitments Only                   │
│                         ▼                                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  BLOCKCHAIN LAYER (Public)                           │   │
│  │  ─────────────────────────────────────────────────── │   │
│  │  • Hash commitments                                  │   │
│  │  • Key identifiers                                   │   │
│  │  • Timestamps                                        │   │
│  │  • NO PII, NO KEYS, NO ENCRYPTED DATA               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. Threat Analysis

### Threat Model

| Threat                                | Mitigation                                       | Residual Risk                                         |
| ------------------------------------- | ------------------------------------------------ | ----------------------------------------------------- |
| **T1**: Attacker compromises database | Data encrypted; DEKs stored separately in HSM    | Low: Would need both database AND HSM compromise      |
| **T2**: Attacker compromises HSM      | FIPS 140-2 L3 hardware; tamper-evident seals     | Very Low: Physical security + audit logging           |
| **T3**: Malicious insider exports PII | Memory-only processing; no logging of raw values | Low: Code review + separation of duties               |
| **T4**: Blockchain reorg erases proof | Multi-chain anchoring; wait for finality         | Very Low: Would require 51% attack on multiple chains |
| **T5**: Hash collision attack         | SHA-256 collision resistance (2^128 operations)  | Negligible: Computationally infeasible                |
| **T6**: Side-channel leakage          | Constant-time operations; memory barriers        | Low: Standard cryptographic hardening                 |

### Attack Surface Analysis

```
┌─────────────────────────────────────────────────────────────┐
│                    Attack Surface                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  PUBLIC INTERNET                                             │
│       │                                                      │
│       ▼                                                      │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐                 │
│  │   WAF   │───▶│   API   │───▶│  Auth   │                 │
│  └─────────┘    └─────────┘    └─────────┘                 │
│                      │              │                        │
│                      ▼              ▼                        │
│               ┌─────────────────────────┐                   │
│               │    Application Core     │                   │
│               │   (Rate Limited, Authed)│                   │
│               └───────────┬─────────────┘                   │
│                           │                                  │
│            ┌──────────────┼──────────────┐                  │
│            ▼              ▼              ▼                  │
│       ┌────────┐    ┌────────┐    ┌────────┐               │
│       │   DB   │    │  HSM   │    │ Chain  │               │
│       │(Encr.) │    │(FIPS)  │    │(Public)│               │
│       └────────┘    └────────┘    └────────┘               │
│                                                              │
│  Attack vectors: API abuse, auth bypass, injection          │
│  Mitigations: WAF, rate limiting, input validation,         │
│               parameterized queries, RBAC                    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Incident Response: Accidental On-Chain PII

In the extremely unlikely event that PII is accidentally anchored to blockchain:

1. **Immediate**: Halt all anchoring operations
2. **0-1 hours**: Assess scope and identify affected records
3. **1-4 hours**: Notify affected data subjects and regulators
4. **4-24 hours**: Implement compensating controls
5. **24-72 hours**: Publish incident report
6. **Ongoing**: Forward mitigation (cannot delete, but can minimize exposure)

**Prevention Measures:**

- Automated payload linting before anchoring
- Schema validation rejects structured PII patterns
- Pre-production audit of all anchoring operations

---

## 9. Compliance Mapping

### GDPR Article 17 Compliance

| GDPR Requirement             | Halogate Implementation                   |
| ---------------------------- | ----------------------------------------- |
| Right to erasure             | Crypto shredding destroys encryption keys |
| Without undue delay          | Automated workflow with SLA tracking      |
| Confirmation to data subject | Verification hash + blockchain receipt    |
| Third-party notification     | Audit trail includes all systems touched  |

### CCPA §1798.105 Compliance

| CCPA Requirement                   | Halogate Implementation                         |
| ---------------------------------- | ----------------------------------------------- |
| Delete personal information        | Key destruction renders data unrecoverable      |
| Direct service providers to delete | Shredding manifest covers all storage locations |
| Verification of request            | Identity verification before processing         |

### MiCA Compliance (Crypto-Specific)

| MiCA Requirement              | Halogate Implementation                     |
| ----------------------------- | ------------------------------------------- |
| Record-keeping with privacy   | Hash-based audit trail; no raw PII on-chain |
| Demonstrable compliance       | Blockchain-anchored evidence                |
| Regulatory inspection support | Export audit bundles with verification      |

---

## 10. Implementation Details

### Core Services

#### CryptoShreddingService

```typescript
class CryptoShreddingService {
  // Encrypt PII with unique DEK
  async encryptPII(data: PIIPayload): Promise<EncryptedRecord> {
    const dek = await this.generateDEK();
    const encrypted = await this.encrypt(data, dek);
    const wrappedKey = await this.wrapKey(dek);

    // Zero raw PII from memory immediately
    this.secureZero(data);

    return {
      encryptedPayload: encrypted,
      keyId: dek.id,
      wrappedKey: wrappedKey,
      piiHash: this.hash(data), // For audit, not the data
    };
  }

  // Destroy key and generate proof
  async destroyKey(keyId: string): Promise<DestructionReceipt> {
    const receipt = await this.hsm.zeroizeKey(keyId);

    // Verify key is no longer accessible
    const verifyDestroyed = await this.hsm.keyExists(keyId);
    if (verifyDestroyed) {
      throw new Error("Key destruction verification failed");
    }

    return {
      keyId,
      destructionMethod: "HSM_ZEROIZATION",
      timestamp: Date.now(),
      attestation: receipt.signature,
    };
  }
}
```

#### ChainEvidenceIntegration

```typescript
class ChainEvidenceIntegration {
  // Anchor shredding proof to blockchain
  async anchorShredEvidence(destruction: DestructionReceipt): Promise<ChainEvidence> {
    // Compute commitment (NO PII in this hash)
    const commitment = crypto
      .createHash("sha256")
      .update(destruction.keyId)
      .update(destruction.encryptedDataHash)
      .update(destruction.timestamp.toString())
      .update(destruction.attestation)
      .digest("hex");

    // Anchor to blockchain
    const evidence = await this.connector.submitEvidence({
      type: "crypto_shredding",
      commitment,
      keyId: destruction.keyId,
      timestamp: destruction.timestamp,
    });

    // Wait for finality
    await this.waitForConfirmations(evidence.txHash, 12);

    return evidence;
  }
}
```

### Supported Networks

| Network          | Chain ID | Finality | Use Case            |
| ---------------- | -------- | -------- | ------------------- |
| Ethereum Mainnet | 1        | ~15 min  | High-value evidence |
| Polygon          | 137      | ~2 min   | Standard evidence   |
| Arbitrum         | 42161    | ~1 min   | Fast anchoring      |
| Base             | 8453     | ~1 min   | Cost-effective      |

---

## 11. Audit Considerations

### For Security Auditors

**Code Review Focus Areas:**

1. `server/services/cryptoShreddingService.ts` - Key generation and destruction
2. `server/services/chainEvidenceIntegration.ts` - Blockchain anchoring
3. `server/routes/chainEvidenceRoutes.ts` - API security

**Key Questions:**

- Is PII ever logged or persisted in plaintext?
- Are DEKs properly isolated and destroyed?
- Can the commitment be reverse-engineered to reveal PII?
- Is the verification mechanism independently reproducible?

### For Blockchain Auditors

**Smart Contract Considerations:**

- Currently using transaction data field for anchoring (no custom contract)
- Future: Consider dedicated evidence registry contract
- Multi-chain support with consistent commitment format

**Verification Independence:**

- All data needed to verify is in the blockchain transaction
- No dependency on Halogate systems for verification
- Block explorer links provided for transparency

### Audit Checklist

- [ ] Verify no PII in blockchain transactions
- [ ] Confirm HSM key destruction is irreversible
- [ ] Test hash verification independently
- [ ] Review access controls on shredding operations
- [ ] Validate audit trail completeness
- [ ] Check for timing side channels
- [ ] Verify memory zeroing after PII processing

---

## Appendix A: Glossary

| Term                 | Definition                                                    |
| -------------------- | ------------------------------------------------------------- |
| **Crypto Shredding** | Rendering data unrecoverable by destroying its encryption key |
| **DEK**              | Data Encryption Key - unique key per data subject             |
| **KEK**              | Key Encryption Key - wraps DEKs for storage                   |
| **HSM**              | Hardware Security Module - tamper-resistant key storage       |
| **Commitment**       | Cryptographic hash binding data to a specific value           |
| **Finality**         | Point at which blockchain transaction cannot be reversed      |
| **Attestation**      | Signed proof from HSM that key was destroyed                  |

## Appendix B: References

1. NIST SP 800-88 Rev. 1 - Guidelines for Media Sanitization
2. GDPR Article 17 - Right to Erasure
3. CCPA §1798.105 - Consumers' Right to Deletion
4. FIPS 140-2 - Security Requirements for Cryptographic Modules
5. MiCA Regulation - Markets in Crypto-Assets

---

## Contact

For security disclosures or audit inquiries:

- **Security Team**: security@halogate.io
- **GitHub**: github.com/halogate/crypto-shredding

---

_This document is provided for security audit and compliance review purposes. The architecture described represents Halogate's production implementation as of January 2026._
