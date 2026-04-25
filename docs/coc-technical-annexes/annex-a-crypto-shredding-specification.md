# Technical Annex A: Crypto-Shredding Implementation Specification

**Code of Conduct Reference**: Section 3
**Version**: 1.0
**Date**: January 2026

---

## 1. Executive Summary

This technical specification defines cryptographically sound methods for achieving GDPR Article 17 "right to erasure" compliance where direct data deletion is technically impossible. Crypto-shredding renders personal data permanently inaccessible through cryptographic key destruction, achieving functional equivalence to data deletion.

---

## 2. Technical Requirements

### 2.1 Encryption Standards

**Minimum Requirements**:

- **Algorithm**: AES-256-GCM or ChaCha20-Poly1305
- **Key Length**: 256 bits minimum
- **Mode**: Authenticated encryption (AEAD)
- **IV/Nonce**: Cryptographically random, never reused
- **Authentication Tag**: Verified before decryption

**Rationale**: AES-256 provides 128-bit security margin. GCM mode provides authentication preventing tampering. ChaCha20-Poly1305 offers software performance advantages.

### 2.2 Key Architecture

**Recommended Structure**: Three-tier key hierarchy

```
Master Key (stored in HSM)
    └── Key Encryption Keys (KEK) per data category
            └── Data Encryption Keys (DEK) per data subject or record
```

**Benefits**:

- **Key segregation**: Individual erasure without affecting other data
- **Performance**: DEKs can be software-resident, encrypted by KEK
- **Security**: Master key never leaves HSM
- **Rotation**: Rotate KEKs without re-encrypting all data

### 2.3 Key Generation

```python
# Pseudocode for secure key generation
import secrets
import hmac
import hashlib

def generate_dek(master_key: bytes, data_subject_id: str, timestamp: int) -> bytes:
    """
    Generate deterministic but unguessable DEK from master key
    Uses HKDF (HMAC-based Key Derivation Function)
    """
    salt = f"{data_subject_id}:{timestamp}".encode()
    info = b"Halogate CoC Data Encryption Key v1"

    # HKDF-Extract
    prk = hmac.new(salt, master_key, hashlib.sha256).digest()

    # HKDF-Expand
    okm = hmac.new(prk, info + b"\x01", hashlib.sha256).digest()

    return okm  # 256-bit key
```

**Security Properties**:

- Forward secrecy: Compromise of one DEK doesn't reveal others
- Deterministic: Same inputs produce same key (for key recovery if needed)
- Pseudo-random: Computationally indistinguishable from random

### 2.4 Encryption Implementation

```python
# Pseudocode for AEAD encryption
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import os

def encrypt_personal_data(
    plaintext: bytes,
    dek: bytes,
    associated_data: bytes
) -> tuple[bytes, bytes]:
    """
    Encrypt personal data with AES-256-GCM
    Returns (nonce, ciphertext) tuple
    """
    aesgcm = AESGCM(dek)
    nonce = os.urandom(12)  # 96-bit nonce for GCM
    ciphertext = aesgcm.encrypt(nonce, plaintext, associated_data)

    return (nonce, ciphertext)

def decrypt_personal_data(
    nonce: bytes,
    ciphertext: bytes,
    dek: bytes,
    associated_data: bytes
) -> bytes:
    """
    Decrypt and authenticate personal data
    Raises exception if authentication fails
    """
    aesgcm = AESGCM(dek)
    plaintext = aesgcm.decrypt(nonce, ciphertext, associated_data)

    return plaintext
```

**Associated Data**: Include metadata that must remain authentic:

- Data subject ID
- Data category
- Encryption timestamp
- Chain ID (if blockchain-linked)

---

## 3. Hardware Security Module (HSM) Requirements

### 3.1 Certification Standards

**Minimum**: FIPS 140-2 Level 2
**Recommended**: FIPS 140-3 Level 3 or Common Criteria EAL4+

**FIPS 140-2 Levels**:

- **Level 1**: Software encryption (insufficient for CoC)
- **Level 2**: Physical tamper-evidence, role-based authentication
- **Level 3**: Physical tamper-response, identity-based authentication
- **Level 4**: Environmental protection, penetration resistance

### 3.2 Cloud HSM Options

**AWS CloudHSM**:

- FIPS 140-2 Level 3 validated
- Customer-exclusive HSM instances
- Integration with AWS KMS
- Multi-AZ deployment for availability

**Azure Dedicated HSM**:

- FIPS 140-2 Level 3 certified
- Thales Luna Network HSM
- Customer-managed, single-tenant
- VNet injection for network isolation

**Google Cloud HSM**:

- FIPS 140-2 Level 3 certified
- Cloud KMS managed service
- Automatic key rotation
- Regional and multi-regional options

### 3.3 Key Storage Best Practices

1. **Never export master keys**: Keys generated in HSM stay in HSM
2. **Multi-party authorization**: Require 2+ approvals for sensitive operations
3. **Audit logging**: Log all key access and operations
4. **Backup**: HSM key backup to secure offline storage
5. **Disaster recovery**: Multi-HSM deployments in geographically distributed regions

---

## 4. Key Destruction Procedures

### 4.1 Destruction Methods

**Cryptographic Zeroization** (software keys):

```python
def secure_key_destruction(key_bytes: bytearray):
    """
    Securely destroy encryption key in memory
    Overwrites with random data before deallocation
    """
    import secrets

    # Overwrite with random bytes (3 passes)
    for _ in range(3):
        key_bytes[:] = secrets.token_bytes(len(key_bytes))

    # Overwrite with zeros
    key_bytes[:] = bytes(len(key_bytes))

    # Delete reference
    del key_bytes
```

**HSM Key Destruction**:

- Invoke HSM deletion command
- Verify deletion via HSM audit log
- Confirm key no longer retrievable

**Physical Destruction** (backup media):

- Degaussing for magnetic media
- Physical shredding for solid-state media
- Certificate of destruction from certified vendor

### 4.2 Destruction Certificate

**Required Fields**:

```json
{
  "certificate_id": "uuid-v4",
  "data_subject_id": "hashed-identifier",
  "key_id": "key-identifier",
  "destruction_timestamp": "2026-01-15T14:30:00Z",
  "destruction_method": "HSM_DELETION",
  "key_hash_before_destruction": "sha256-hash",
  "verification_hash": "sha256-of-destruction-event",
  "responsible_party": "DPO Name",
  "witnessing_party": "Compliance Officer Name",
  "signature": "digital-signature-of-certificate",
  "irreversibility_attestation": "I attest that the key has been irreversibly destroyed"
}
```

### 4.3 Timeline Requirements

Per CoC Requirement 3.4:

- **Verification**: ≤24 hours from erasure request receipt
- **Destruction**: ≤72 hours from verified request
- **Notification**: ≤7 days confirmation to data subject

**Implementation Workflow**:

1. Data subject submits erasure request (Day 0)
2. Identity verification (Day 0-1)
3. Key destruction executed (Day 1-3)
4. Destruction certificate generated (Day 3)
5. Data subject notified (Day 3-7)

---

## 5. Testing and Validation

### 5.1 Effectiveness Testing

**Test Scenarios**:

1. **Inaccessibility Test**:
   - Encrypt test data with DEK
   - Destroy DEK per procedure
   - Attempt decryption (must fail)
   - Verify no key recovery possible

2. **Key Segregation Test**:
   - Create multiple DEKs for different subjects
   - Destroy one DEK
   - Verify other data remains accessible
   - Confirm destroyed data inaccessible

3. **Performance Test**:
   - Measure key destruction time
   - Verify <72 hour timeline achievable
   - Test under load (concurrent requests)

### 5.2 Audit Requirements

**Annual Third-Party Audit** (CoC Requirement 3.6):

- Key management procedures review
- HSM configuration assessment
- Destruction procedure testing
- Certificate generation verification
- Timeline compliance validation
- Penetration testing of key storage

**Auditor Qualifications**:

- CISA, CISSP, or equivalent certification
- HSM/cryptography expertise
- GDPR compliance knowledge
- Independence from signatory

---

## 6. Alternative Approaches

### 6.1 Split-Key Escrow (Recommended)

**Concept**: Split master key into N shares, require M shares for reconstruction (M-of-N threshold)

**Implementation**: Shamir's Secret Sharing

```python
# Pseudocode for secret sharing
from secretsharing import ShamirSecretSharing

# Split key into 5 shares, require 3 to reconstruct
shares = ShamirSecretSharing.split_secret(master_key, threshold=3, num_shares=5)

# Distribute shares to independent parties
party_1_share = shares[0]  # Board member
party_2_share = shares[1]  # DPO
party_3_share = shares[2]  # External auditor
party_4_share = shares[3]  # Legal counsel
party_5_share = shares[4]  # Backup secure storage

# Any 3 parties can reconstruct
reconstructed = ShamirSecretSharing.recover_secret([shares[0], shares[2], shares[4]])
assert reconstructed == master_key
```

**Benefits**:

- No single point of failure
- Protection against internal threats
- Disaster recovery capability
- Governance and oversight

**Trade-offs**:

- Operational complexity
- Reconstruction latency
- Coordination overhead

### 6.2 Time-Locked Encryption

**Concept**: Keys automatically destroyed after retention period expires

**Implementation**: Smart contract or time-lock puzzle

- Encrypt DEK with time-specific key
- Time-specific key only available during retention period
- After retention expires, key mathematically unrecoverable

**Benefits**:

- Automated compliance
- Reduced operational overhead
- Verifiable deletion timeline

**Limitations**:

- Relies on time-lock mechanism security
- Early deletion still requires manual intervention
- Immature technology (use with caution)

---

## 7. Integration with Blockchain Systems

### 7.1 Hybrid Architecture

**Pattern**: Off-chain encrypted storage with on-chain commitments

```
┌─────────────────┐
│  Blockchain     │
│                 │
│  Transaction    │──────┐
│  Hash: 0xabc... │      │
│  Data Hash:     │      │ Cryptographic
│  sha256(...)    │◄─────┘ binding
└─────────────────┘

┌─────────────────────────┐
│  Off-Chain Database     │
│                         │
│  Encrypted Data:        │
│  {nonce, ciphertext}    │
│                         │
│  DEK (in HSM)          │
└─────────────────────────┘
```

**Workflow**:

1. Personal data encrypted with DEK
2. Hash of encrypted data stored on-chain
3. Encrypted data stored off-chain
4. On-chain hash commits to specific data version
5. Upon erasure: DEK destroyed, encrypted data becomes gibberish
6. On-chain hash remains but points to inaccessible data

### 7.2 Zero-Knowledge Compliance Proofs

**Concept**: Prove crypto-shredding occurred without revealing details

**Use Case**: Auditor verification without data access

```
Prover (Company):
- Has: destruction certificate, key hash
- Proves: "I destroyed key with hash H at time T"

Verifier (Auditor):
- Learns: Destruction occurred
- Does not learn: Which data subject, key contents

Implementation: zk-SNARKs (Groth16, PLONK)
```

**Benefits**:

- Privacy-preserving audits
- Public verifiability (if desired)
- Reduced auditor access to sensitive data

---

## 8. Compliance Checklist

### Implementation Checklist

- [ ] AES-256-GCM or ChaCha20-Poly1305 encryption
- [ ] FIPS 140-2 Level 2+ HSM for key storage
- [ ] Three-tier key hierarchy (Master → KEK → DEK)
- [ ] Key-per-data-subject or key-per-category architecture
- [ ] Documented key generation procedures
- [ ] Secure key destruction procedures
- [ ] Destruction certificate generation
- [ ] 72-hour maximum destruction timeline
- [ ] Annual third-party audit of crypto-shredding
- [ ] Destruction testing (inaccessibility verification)
- [ ] Staff training on crypto-shredding procedures
- [ ] Incident response for key compromise

### Documentation Requirements

- [ ] Crypto-shredding technical specification
- [ ] Key architecture diagrams
- [ ] HSM configuration documentation
- [ ] Destruction procedure SOPs
- [ ] Certificate templates and samples
- [ ] Testing results and validation reports
- [ ] Audit reports (annual)
- [ ] DPIA covering crypto-shredding risks

---

## 9. References

**GDPR Guidance**:

- EDPB Guidelines 5/2019 on "consent" criteria (key generation timing)
- CNIL guidance on pseudonymization (2019)
- German DPA guidance on crypto-shredding (2020)

**Technical Standards**:

- NIST SP 800-57: Key Management Recommendations
- NIST SP 800-88: Guidelines for Media Sanitization
- FIPS 140-3: Security Requirements for Cryptographic Modules
- ISO/IEC 19790: Security requirements for cryptographic modules

**Cryptographic References**:

- RFC 5869: HKDF (HMAC-based Key Derivation Function)
- RFC 5116: AEAD Cipher Interface
- RFC 7539: ChaCha20-Poly1305 AEAD

---

**Document Control**:

- Version: 1.0
- Date: January 2026
- Author: Halogate Technical Team
- Review: Annual
- Contact: tech@halogate.io
