# Appendix F: Crypto-Shredding Technical Specifications

**GDPR Article 40 Code of Conduct for Blockchain Industry**
**Version**: 1.0
**Date**: January 2026

---

## Purpose

This appendix provides comprehensive technical specifications and reference implementations for crypto-shredding, enabling blockchain operators to achieve functional equivalence to data deletion when direct deletion is technically impossible due to blockchain immutability.

**What is Crypto-Shredding?**

Crypto-shredding (also called cryptographic erasure or crypto-deletion) is the practice of rendering personal data permanently and irreversibly inaccessible by destroying the cryptographic keys used to encrypt that data. When properly implemented, crypto-shredding achieves "functional deletion" recognized by the European Data Protection Board (EDPB) as a valid method for satisfying GDPR Article 17 (Right to Erasure) requirements.

**Regulatory Recognition**:

- EDPB Opinion 05/2014 on Anonymisation Techniques recognizes that data rendered permanently inaccessible may no longer constitute personal data
- CNIL (French DPA) Blockchain guidance acknowledges crypto-shredding as acceptable for immutable data
- Article 29 Working Party WP216 recognizes encryption with key destruction as equivalent to deletion when data recovery is impossible

---

## Table of Contents

1. High-Level Architecture
2. Cryptographic Standards
3. Key Management Architecture
4. Encryption Implementation
5. Key Destruction Procedures
6. Testing and Validation
7. Audit Requirements
8. Implementation Checklist
9. Reference Implementations

---

## 1. High-Level Architecture

### 1.1 System Components

```
┌─────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                        │
│  (User Requests, Smart Contracts, APIs)                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              ENCRYPTION/DECRYPTION SERVICE                   │
│  • Key Request & Authorization                               │
│  • Data Encryption (AES-256-GCM)                            │
│  • Data Decryption (with audit logging)                     │
└────────────────────┬────────────────────────────────────────┘
                     │
          ┌──────────┴──────────┐
          ▼                     ▼
┌──────────────────┐   ┌──────────────────────┐
│  KEY MANAGEMENT  │   │  ENCRYPTED DATA       │
│     SERVICE      │   │    STORAGE            │
│                  │   │                       │
│  • KEK Storage   │   │  • On-Chain Storage   │
│  • DEK Generation│   │    (Immutable)        │
│  • Key Rotation  │   │  • Off-Chain Storage  │
│  • Key Deletion  │   │    (Database, Files)  │
└────────┬─────────┘   └──────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│   HARDWARE SECURITY MODULE (HSM)              │
│   • Master Key (MK) Storage                   │
│   • Key Encryption Keys (KEK) Protection      │
│   • Cryptographic Operations                  │
│   • Key Destruction with Certificate          │
│   • FIPS 140-2 Level 2+ Certified            │
└──────────────────────────────────────────────┘
```

### 1.2 Data Flow

**Encryption Flow (Data Write)**:

1. User submits data requiring on-chain storage (e.g., transaction metadata)
2. Application generates unique Data Encryption Key (DEK) for this data
3. DEK encrypts data using AES-256-GCM
4. DEK itself is encrypted with Key Encryption Key (KEK) from HSM
5. Encrypted data stored on-chain or off-chain as needed
6. Encrypted DEK stored in key management database (separate from data)
7. Audit log records encryption event

**Decryption Flow (Data Read)**:

1. Application requests data access (requires authorization)
2. System retrieves encrypted data and encrypted DEK
3. HSM decrypts DEK using KEK (with access control verification)
4. Decrypted DEK used to decrypt data
5. Plaintext data returned to authorized application
6. Audit log records decryption event (who, when, what)

**Erasure Flow (Key Destruction)**:

1. Data subject submits erasure request (Article 17)
2. Identity verification performed
3. Erasure request approved by DPO or automated workflow
4. Key Management Service identifies all DEKs associated with user
5. HSM performs secure key destruction per NIST SP 800-88
6. HSM issues destruction certificate with timestamp
7. Encrypted data remains but is now permanently undecryptable
8. User notified of erasure completion
9. Audit log records erasure event

### 1.3 Key Hierarchy

```
                    ┌─────────────────────┐
                    │   Master Key (MK)   │
                    │   (HSM Root Key)    │
                    │   Never Exported    │
                    └──────────┬──────────┘
                               │ Encrypts
                               ▼
                    ┌─────────────────────┐
                    │ Key Encryption Key  │
                    │      (KEK)          │
                    │   (HSM Protected)   │
                    └──────────┬──────────┘
                               │ Encrypts
                               ▼
                    ┌─────────────────────┐
                    │ Data Encryption Key │
                    │       (DEK)         │
                    │  (Generated per     │
                    │   user or dataset)  │
                    └──────────┬──────────┘
                               │ Encrypts
                               ▼
                    ┌─────────────────────┐
                    │   Personal Data     │
                    │   (Encrypted)       │
                    └─────────────────────┘
```

**Rationale for Hierarchy**:

- **Master Key (MK)**: Never leaves HSM, provides root of trust
- **Key Encryption Key (KEK)**: Long-lived key, encrypted by MK, rotated annually
- **Data Encryption Key (DEK)**: Per-user or per-dataset key, can be destroyed for erasure without affecting other users

---

## 2. Cryptographic Standards

### 2.1 Encryption Algorithm

**Primary Algorithm**: AES-256-GCM (Advanced Encryption Standard, 256-bit key, Galois/Counter Mode)

**Rationale**:

- **Security**: AES-256 is approved by NIST and ECRYPT-CSA for long-term protection
- **Authenticated Encryption**: GCM provides both confidentiality and integrity/authenticity
- **Performance**: Hardware-accelerated on modern processors (AES-NI)
- **Standardization**: FIPS 197, ISO/IEC 18033-3

**Alternative Algorithm** (if required): ChaCha20-Poly1305

- Use case: Platforms without AES-NI hardware acceleration
- Security: Comparable to AES-256-GCM
- Standardization: RFC 8439, IETF standard

### 2.2 Key Sizes

| Key Type                  | Algorithm | Key Size | Justification                 |
| ------------------------- | --------- | -------- | ----------------------------- |
| Master Key (MK)           | AES       | 256 bits | Maximum security for root key |
| Key Encryption Key (KEK)  | AES       | 256 bits | Long-term protection          |
| Data Encryption Key (DEK) | AES       | 256 bits | Protection of personal data   |

**Minimum Security Level**: 128-bit security strength per NIST SP 800-57

### 2.3 Initialization Vectors (IVs)

**GCM Mode IV Requirements**:

- **Size**: 96 bits (12 bytes) - recommended for GCM
- **Generation**: Cryptographically secure random number generator (CSRNG)
- **Uniqueness**: MUST be unique for each encryption operation with the same key
- **Storage**: Stored alongside ciphertext (IVs are not secret)

**IV Generation Method**:

```python
import os
iv = os.urandom(12)  # 12 bytes = 96 bits
```

**⚠️ CRITICAL**: Never reuse an IV with the same key in GCM mode. IV reuse breaks authentication and can leak plaintext.

### 2.4 Authentication Tags

**GCM Authentication Tag**:

- **Size**: 128 bits (16 bytes) - full security
- **Purpose**: Verify data integrity and authenticity
- **Storage**: Stored alongside ciphertext and IV

**Tag Verification**: MUST be performed before decryption to prevent attacks.

### 2.5 Random Number Generation

**Requirements**: FIPS 140-2 approved deterministic random bit generator (DRBG)

**Recommended**:

- Hardware RNG (e.g., Intel RDRAND/RDSEED)
- OS-provided CSRNG (e.g., `/dev/urandom` on Linux, `CryptGenRandom` on Windows)
- HSM RNG (highest quality)

**NOT Acceptable**:

- Pseudo-random generators without cryptographic strength
- Predictable seeds (timestamps, counters)

### 2.6 Key Derivation

If deriving keys from master secrets, use:

**HKDF (HMAC-based Key Derivation Function)** - RFC 5869

- Hash function: SHA-256 or SHA-384
- Salt: Unique per derivation context
- Info: Context and application-specific information

**PBKDF2** (for password-based key derivation, if applicable)

- Hash function: SHA-256
- Iterations: Minimum 100,000 (adjust based on security vs. performance)
- Salt: 128-bit random salt

---

## 3. Key Management Architecture

### 3.1 Hardware Security Module (HSM) Requirements

**Certification**: FIPS 140-2 Level 2 or higher (Level 3+ preferred)

**FIPS 140-2 Level 2 Requirements**:

- Tamper-evident physical security
- Role-based authentication (minimum 2 roles)
- Audit logging of all operations
- Cryptographic module testing

**FIPS 140-2 Level 3 Enhancements** (recommended):

- Tamper-resistant physical security
- Identity-based authentication
- Physical intrusion detection and zeroization

**Approved HSM Vendors**:

- Thales Luna HSM
- Entrust nShield HSM
- Utimaco HSM
- AWS CloudHSM (FIPS 140-2 Level 3)
- Azure Dedicated HSM
- Google Cloud HSM

**HSM Capabilities Required**:

- AES-256-GCM encryption/decryption
- Secure key generation (CSRNG)
- Key wrapping/unwrapping
- Secure key storage (keys never exported in plaintext)
- Key destruction with certificate generation
- Audit logging (tamper-evident logs)
- Redundancy and backup

### 3.2 Key Lifecycle Management

**Key States**:

1. **Pre-Activation**: Key generated but not yet in use
2. **Active**: Key in operational use for encryption/decryption
3. **Deactivated**: Key no longer used for new encryption, but still available for decryption
4. **Compromised**: Key suspected or confirmed compromised, flagged for replacement
5. **Destroyed**: Key permanently deleted, data is permanently inaccessible

**Key State Transitions**:

```
Generation → Pre-Activation → Active → Deactivated → Destroyed
                                  ↓
                              Compromised → Emergency Destruction
```

### 3.3 Key Generation

**Master Key (MK) Generation**:

- Generated within HSM, never exported
- Performed during HSM initialization
- Backed up using secure key backup procedures (dual control, split knowledge)
- Backup stored in geographically separate location (disaster recovery)

**Key Encryption Key (KEK) Generation**:

- Generated within HSM
- Encrypted by Master Key
- Can be exported only in encrypted form (for backup)
- Rotation: Annual minimum, or after compromise

**Data Encryption Key (DEK) Generation**:

- Generated by Key Management Service
- Unique per user or per dataset (design decision - see Section 3.6)
- Encrypted by KEK immediately after generation
- Plaintext DEK held in memory only during encryption/decryption operation

**Generation Code Example (Python)**:

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
import os

def generate_dek():
    """Generate a 256-bit Data Encryption Key"""
    return os.urandom(32)  # 32 bytes = 256 bits

def encrypt_dek_with_kek(dek, kek):
    """Encrypt DEK using KEK with AES-256-GCM"""
    iv = os.urandom(12)  # 96-bit IV
    cipher = Cipher(
        algorithms.AES(kek),
        modes.GCM(iv),
        backend=default_backend()
    )
    encryptor = cipher.encryptor()
    encrypted_dek = encryptor.update(dek) + encryptor.finalize()

    return {
        'encrypted_dek': encrypted_dek,
        'iv': iv,
        'tag': encryptor.tag
    }
```

### 3.4 Key Storage

**Master Key (MK) Storage**:

- Location: Inside HSM only
- Backup: Secure key backup to geographically separate HSM (encrypted transport)
- Access: No direct access, used only by HSM internal operations

**Key Encryption Key (KEK) Storage**:

- Location: Inside HSM, encrypted by MK
- Backup: Encrypted backup stored securely, dual control access
- Access: HSM operators with multi-factor authentication

**Data Encryption Key (DEK) Storage**:

- Location: Key Management Database (separate from encrypted data)
- Format: Encrypted with KEK (never stored in plaintext)
- Metadata: Key ID, creation date, user/dataset association, state
- Backup: Database backups with encryption at rest

**Key Management Database Schema**:

```sql
CREATE TABLE encryption_keys (
    key_id UUID PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,  -- Associated user or dataset
    encrypted_dek BYTEA NOT NULL,   -- DEK encrypted with KEK
    dek_iv BYTEA NOT NULL,           -- IV used for DEK encryption
    dek_tag BYTEA NOT NULL,          -- GCM authentication tag
    kek_id VARCHAR(255) NOT NULL,    -- Which KEK was used
    key_state VARCHAR(50) NOT NULL,  -- active, deactivated, destroyed
    created_at TIMESTAMP NOT NULL,
    activated_at TIMESTAMP,
    deactivated_at TIMESTAMP,
    destroyed_at TIMESTAMP,
    destruction_certificate TEXT,    -- HSM destruction certificate
    INDEX idx_user_id (user_id),
    INDEX idx_key_state (key_state)
);
```

### 3.5 Key Access Control

**Role-Based Access Control (RBAC)**:

| Role                    | Permissions                                    | Authentication                       |
| ----------------------- | ---------------------------------------------- | ------------------------------------ |
| **HSM Administrator**   | Initialize HSM, generate MK, backup operations | Multi-factor + Dual control (2 of 3) |
| **Key Manager**         | Generate KEKs, rotate KEKs, view key metadata  | Multi-factor + Role certificate      |
| **Application Service** | Request DEK decryption, log access             | API key + mTLS + IP whitelist        |
| **DPO/Privacy Officer** | Authorize key destruction, view audit logs     | Multi-factor + Approval workflow     |
| **Auditor**             | Read-only access to audit logs and procedures  | Multi-factor + Time-limited access   |

**Least Privilege**: Application services can only request key operations via API, cannot directly access keys.

**Separation of Duties**: No single person can both generate keys and destroy keys without oversight.

### 3.6 Key Granularity Design

**Option 1: One DEK Per User** (Recommended)

- **Advantages**:
  - Erasure request deletes one key, affecting only one user
  - Simple user-to-key mapping
  - Clear accountability
- **Disadvantages**:
  - More keys to manage (scales linearly with users)
  - More database storage for encrypted DEKs
- **Best For**: User-centric applications (exchanges, wallets, accounts)

**Option 2: One DEK Per Dataset**

- **Advantages**:
  - Fewer keys to manage
  - Efficient for large datasets shared across users
- **Disadvantages**:
  - Erasure request for one user requires re-encryption of entire dataset
  - Affects multiple users during key destruction
- **Best For**: Shared datasets, analytics databases

**Option 3: Hybrid (One DEK Per User Per Data Category)**

- **Advantages**:
  - Granular erasure (e.g., delete only KYC data, not transaction history)
  - Flexible data retention policies
- **Disadvantages**:
  - Most complex to implement and manage
  - More keys per user
- **Best For**: Complex compliance requirements with varying retention periods

**Recommendation**: Use **Option 1 (One DEK Per User)** unless specific requirements justify complexity of Option 3.

### 3.7 Key Rotation

**Key Rotation Policy**:

| Key Type                  | Rotation Frequency                         | Trigger Events                                 |
| ------------------------- | ------------------------------------------ | ---------------------------------------------- |
| Master Key (MK)           | Every 3-5 years                            | HSM hardware replacement, suspected compromise |
| Key Encryption Key (KEK)  | Annually                                   | Key compromise, staff turnover with key access |
| Data Encryption Key (DEK) | No routine rotation (destroyed on erasure) | Data breach, cryptographic weakness discovery  |

**KEK Rotation Procedure**:

1. Generate new KEK (KEK_new) in HSM
2. For each encrypted DEK:
   - Decrypt DEK using old KEK (KEK_old)
   - Re-encrypt DEK using KEK_new
   - Update database with new encrypted DEK and KEK_id
3. Deactivate KEK_old (keep for decryption of archived data)
4. After grace period (e.g., 90 days), destroy KEK_old

**Zero-Downtime Rotation**: Use dual KEK approach where both KEK_old and KEK_new are active during transition.

---

## 4. Encryption Implementation

### 4.1 Data Encryption Process

**Step-by-Step Procedure**:

1. **Input Validation**: Verify data is authorized for encryption
2. **DEK Retrieval or Generation**:
   - Check if user already has an active DEK
   - If not, generate new DEK and encrypt with KEK
3. **IV Generation**: Generate unique 96-bit IV using CSRNG
4. **Encryption**: Encrypt data with AES-256-GCM using DEK and IV
5. **Output**: Return encrypted data, IV, and authentication tag
6. **Storage**: Store encrypted data separately from encrypted DEK
7. **Audit**: Log encryption event with timestamp, user, data category

**Encryption Function (Python Reference)**:

```python
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
import os
import json

def encrypt_personal_data(plaintext_data, dek):
    """
    Encrypt personal data using AES-256-GCM

    Args:
        plaintext_data: Data to encrypt (bytes or str)
        dek: 256-bit Data Encryption Key (32 bytes)

    Returns:
        dict with encrypted_data, iv, tag (all as hex strings for JSON storage)
    """
    # Convert string to bytes if necessary
    if isinstance(plaintext_data, str):
        plaintext_data = plaintext_data.encode('utf-8')

    # Generate unique IV for this encryption operation
    iv = os.urandom(12)  # 12 bytes = 96 bits

    # Create cipher
    cipher = Cipher(
        algorithms.AES(dek),
        modes.GCM(iv),
        backend=default_backend()
    )
    encryptor = cipher.encryptor()

    # Encrypt data
    ciphertext = encryptor.update(plaintext_data) + encryptor.finalize()

    # Return encrypted data with IV and authentication tag
    return {
        'encrypted_data': ciphertext.hex(),
        'iv': iv.hex(),
        'tag': encryptor.tag.hex(),
        'algorithm': 'AES-256-GCM'
    }

# Example usage
dek = os.urandom(32)  # In production, retrieve from Key Management Service
plaintext = "john.doe@example.com"
encrypted = encrypt_personal_data(plaintext, dek)
print(json.dumps(encrypted, indent=2))
```

### 4.2 Data Decryption Process

**Step-by-Step Procedure**:

1. **Authorization Check**: Verify requester has permission to access data
2. **Retrieve Encrypted Data**: Fetch encrypted data, IV, and tag from storage
3. **Retrieve DEK**: Fetch encrypted DEK from Key Management Database
4. **DEK Decryption**: Request HSM to decrypt DEK using KEK
5. **Data Decryption**: Decrypt data using decrypted DEK, IV, and verify tag
6. **Output**: Return plaintext data to authorized application
7. **Secure Memory**: Overwrite DEK in memory after use
8. **Audit**: Log decryption event with timestamp, user, requester identity

**Decryption Function (Python Reference)**:

```python
def decrypt_personal_data(encrypted_package, dek):
    """
    Decrypt personal data encrypted with AES-256-GCM

    Args:
        encrypted_package: dict with encrypted_data, iv, tag (hex strings)
        dek: 256-bit Data Encryption Key (32 bytes)

    Returns:
        plaintext data (bytes)

    Raises:
        InvalidTag: if authentication fails (data tampered or wrong key)
    """
    from cryptography.exceptions import InvalidTag

    # Convert hex strings back to bytes
    ciphertext = bytes.fromhex(encrypted_package['encrypted_data'])
    iv = bytes.fromhex(encrypted_package['iv'])
    tag = bytes.fromhex(encrypted_package['tag'])

    # Create cipher
    cipher = Cipher(
        algorithms.AES(dek),
        modes.GCM(iv, tag),
        backend=default_backend()
    )
    decryptor = cipher.decryptor()

    try:
        # Decrypt and verify authentication tag
        plaintext = decryptor.update(ciphertext) + decryptor.finalize()
        return plaintext
    except InvalidTag:
        # Authentication failed - data may be tampered or wrong key
        raise ValueError("Decryption failed: Invalid authentication tag")

# Example usage (continued from encryption example)
try:
    decrypted = decrypt_personal_data(encrypted, dek)
    print(f"Decrypted: {decrypted.decode('utf-8')}")
except ValueError as e:
    print(f"Error: {e}")
```

### 4.3 Additional Authenticated Data (AAD)

**Optional Enhancement**: Use GCM's Additional Authenticated Data feature to bind metadata to encrypted data.

**Use Case**: Associate encrypted data with user ID, timestamp, data category without encrypting this metadata.

**Implementation**:

```python
def encrypt_with_aad(plaintext_data, dek, additional_data):
    """Encrypt with Additional Authenticated Data"""
    iv = os.urandom(12)
    cipher = Cipher(algorithms.AES(dek), modes.GCM(iv), backend=default_backend())
    encryptor = cipher.encryptor()

    # Authenticate additional data without encrypting it
    encryptor.authenticate_additional_data(additional_data)

    ciphertext = encryptor.update(plaintext_data) + encryptor.finalize()

    return {
        'encrypted_data': ciphertext.hex(),
        'iv': iv.hex(),
        'tag': encryptor.tag.hex(),
        'aad': additional_data.hex()  # Store AAD for verification during decryption
    }
```

**Benefits**:

- Prevents swapping encrypted data between users
- Detects tampering with metadata
- No additional storage overhead beyond authentication tag

### 4.4 Blockchain-Specific Encryption Patterns

**Pattern 1: Off-Chain Encryption with On-Chain Hash**

```
User Data (plaintext)
  → Encrypt with DEK
    → Store in off-chain database (encrypted)
      → Hash(encrypted_data)
        → Store hash on blockchain (integrity proof)
```

**Use Case**: Prove data existed at a certain time without exposing it.

**Pattern 2: Encrypted Metadata in Smart Contract Events**

```solidity
// Smart Contract (Solidity)
event EncryptedDataStored(
    address indexed user,
    bytes32 encryptedDataHash,
    bytes encryptedMetadata  // Encrypted with user's DEK
);

function storeData(bytes calldata encryptedMetadata) external {
    bytes32 hash = keccak256(encryptedMetadata);
    emit EncryptedDataStored(msg.sender, hash, encryptedMetadata);
}
```

**Off-Chain**: Metadata is encrypted with user's DEK before emission.

**On-Chain**: Only encrypted metadata appears in event logs.

**Erasure**: Destroy DEK → encrypted metadata permanently unreadable.

---

## 5. Key Destruction Procedures

### 5.1 Erasure Request Workflow

```
Data Subject Erasure Request
  ↓
Identity Verification
  ↓
Erasure Request Authorization (DPO or automated)
  ↓
Identify All DEKs Associated with User
  ↓
Verify Legal Retention Obligations
  ↓
  [If retention period active] → Defer erasure until expiry
  ↓
  [If no retention obligation] → Proceed with key destruction
  ↓
Request HSM Key Destruction
  ↓
HSM Executes Secure Key Deletion (NIST SP 800-88)
  ↓
HSM Issues Destruction Certificate
  ↓
Update Key State to "destroyed" in Database
  ↓
Log Erasure Event in Audit Trail
  ↓
Notify Data Subject of Completion
```

### 5.2 Key Destruction Methods

**NIST SP 800-88 Guidelines for Media Sanitization**:

**Clear**: Overwrite with non-sensitive data

- **Method**: Overwrite key storage with zeros or random data
- **Security Level**: Low (may be recoverable with advanced techniques)
- **Acceptable For**: Development/testing environments only

**Purge**: Overwrite multiple times or use cryptographic erase

- **Method**: Multiple-pass overwrite (e.g., 7-pass DoD 5220.22-M) or cryptographic erase
- **Security Level**: Medium-High
- **Acceptable For**: Standard production environments

**Destroy**: Physical destruction of media

- **Method**: Shred, incinerate, or degauss physical HSM
- **Security Level**: Highest
- **Acceptable For**: End-of-life HSM decommissioning

**Recommended for Crypto-Shredding**: **Purge** level with cryptographic erase

### 5.3 HSM Key Destruction

**Cryptographic Erase Procedure** (HSM-dependent, general process):

1. **Authenticate**: HSM administrator authenticates with multi-factor auth
2. **Authorization**: Provide authorization token (e.g., from DPO approval system)
3. **Identify Key**: Specify DEK key identifier for destruction
4. **Backup Check**: Verify key is backed up if retention required (normally NOT for erasure)
5. **Execute Destruction**: HSM executes secure key deletion:
   ```
   zeroize(key_material)           # Overwrite with zeros
   random_fill(key_material)        # Overwrite with random data
   zeroize(key_material)           # Final zero overwrite
   verify_unreadable(key_material) # Attempt to read key (should fail)
   ```
6. **Certificate Generation**: HSM generates destruction certificate:
   ```json
   {
     "key_id": "dek_user_12345",
     "destruction_timestamp": "2026-01-17T14:32:01Z",
     "hsm_serial": "HSM-PROD-001",
     "destruction_method": "cryptographic_erase_nist_sp800_88_purge",
     "operator": "dpo@example.com",
     "certificate_signature": "a3f8e9d2...",
     "hsm_signature": "7b2c1a4f..."
   }
   ```
7. **Verification**: Attempt to decrypt data with destroyed key (should fail)
8. **Documentation**: Store destruction certificate in compliance records

### 5.4 Destruction Certificate

**Certificate Requirements**:

- Unique certificate identifier
- Timestamp of destruction (ISO 8601 format)
- Key identifier(s) destroyed
- Destruction method (NIST SP 800-88 compliance level)
- HSM serial number and firmware version
- Operator identity (who authorized destruction)
- Digital signature from HSM (cryptographic proof)
- Retention: 7 years minimum (proof of GDPR compliance)

**Certificate Storage**: Immutable audit log or compliance document management system

### 5.5 Verification of Destruction

**Post-Destruction Testing**:

1. **Attempt Decryption**: Try to decrypt data with destroyed key
   - **Expected Result**: Decryption fails (key not found or authentication error)

2. **Key Retrieval Attempt**: Query Key Management Service for destroyed key
   - **Expected Result**: Key state = "destroyed", no plaintext key returned

3. **Data Recovery Attempt**: Attempt to recover encrypted data without key
   - **Expected Result**: Data remains encrypted and unreadable (brute force infeasible)

**Test Code Example**:

```python
def verify_key_destruction(key_id, key_management_service):
    """Verify a key has been properly destroyed"""

    # Test 1: Key should not be retrievable
    try:
        key = key_management_service.get_key(key_id)
        if key['state'] != 'destroyed':
            return False, "Key still in active state"
    except KeyNotFoundException:
        pass  # Expected - key should not be found

    # Test 2: Decryption should fail
    encrypted_data = get_sample_encrypted_data(key_id)
    try:
        plaintext = key_management_service.decrypt(encrypted_data, key_id)
        return False, "Decryption succeeded when it should have failed"
    except KeyDestroyedException:
        pass  # Expected

    # Test 3: Destruction certificate should exist
    cert = get_destruction_certificate(key_id)
    if not cert:
        return False, "Destruction certificate not found"

    # Verify certificate signature
    if not verify_hsm_signature(cert):
        return False, "Destruction certificate signature invalid"

    return True, "Key destruction verified"
```

### 5.6 Bulk Erasure

For erasure requests affecting multiple keys (e.g., user with multiple DEKs):

**Procedure**:

1. Identify all keys associated with user/dataset
2. Verify no legal retention obligations for ANY of the keys
3. Execute destruction sequentially or in batch (HSM-dependent)
4. Generate individual or aggregate destruction certificate
5. Verify destruction of all keys
6. Single notification to data subject after all completions

**Atomicity**: Treat bulk erasure as single transaction - either all keys destroyed or none (rollback on failure).

### 5.7 Emergency Key Destruction

**Scenario**: Suspected key compromise, legal order, or security breach

**Procedure**:

1. **Immediate**: Deactivate key (prevent further use)
2. **Within 1 hour**: Assess impact, identify affected data
3. **Within 4 hours**: Execute key destruction if confirmed compromise
4. **Within 24 hours**: Notify affected data subjects (if personal data breach)
5. **Within 72 hours**: Notify supervisory authority (if breach threshold met per Article 33)

**Emergency Authorization**: Pre-approved emergency destruction authority (CISO + DPO dual approval)

---

## 6. Testing and Validation

### 6.1 Unit Testing

**Test Cases**:

1. **Test: Encryption Produces Different Ciphertexts for Same Plaintext**
   - Encrypt same plaintext twice with same key
   - Verify ciphertexts differ (due to unique IVs)
   - Purpose: Confirm IV uniqueness

2. **Test: Decryption Recovers Original Plaintext**
   - Encrypt data, decrypt data
   - Verify plaintext matches original
   - Purpose: Confirm encryption/decryption correctness

3. **Test: Authentication Tag Verification Detects Tampering**
   - Encrypt data, modify ciphertext by 1 bit
   - Attempt decryption
   - Verify decryption fails with InvalidTag
   - Purpose: Confirm integrity protection

4. **Test: Wrong Key Fails Decryption**
   - Encrypt with key_A, attempt decrypt with key_B
   - Verify decryption fails
   - Purpose: Confirm key specificity

5. **Test: Key Destruction Makes Data Unrecoverable**
   - Encrypt data, destroy key, attempt decrypt
   - Verify decryption fails (key not found)
   - Purpose: Confirm crypto-shredding effectiveness

**Test Code Example (pytest)**:

```python
import pytest
import os
from crypto_shredding import encrypt_personal_data, decrypt_personal_data, destroy_key

def test_encryption_decryption_roundtrip():
    """Test that encryption and decryption are inverse operations"""
    dek = os.urandom(32)
    plaintext = b"sensitive personal data"

    encrypted = encrypt_personal_data(plaintext, dek)
    decrypted = decrypt_personal_data(encrypted, dek)

    assert decrypted == plaintext

def test_tampering_detection():
    """Test that tampering is detected by authentication tag"""
    from cryptography.exceptions import InvalidTag

    dek = os.urandom(32)
    plaintext = b"sensitive personal data"

    encrypted = encrypt_personal_data(plaintext, dek)

    # Tamper with ciphertext
    tampered = encrypted.copy()
    ciphertext_bytes = bytes.fromhex(tampered['encrypted_data'])
    tampered_bytes = bytearray(ciphertext_bytes)
    tampered_bytes[0] ^= 0x01  # Flip one bit
    tampered['encrypted_data'] = tampered_bytes.hex()

    # Decryption should fail
    with pytest.raises((ValueError, InvalidTag)):
        decrypt_personal_data(tampered, dek)

def test_key_destruction_prevents_decryption():
    """Test that destroyed keys cannot decrypt data"""
    key_id = "test_key_12345"
    dek = os.urandom(32)
    plaintext = b"sensitive personal data"

    # Encrypt data
    encrypted = encrypt_personal_data(plaintext, dek)

    # Simulate key destruction
    destroy_key(key_id)

    # Attempt to retrieve key should fail
    with pytest.raises(KeyDestroyedException):
        retrieve_key(key_id)
```

### 6.2 Integration Testing

**Test Scenarios**:

1. **End-to-End Erasure Request**
   - Submit erasure request through API
   - Verify identity verification step
   - Verify DPO authorization (if manual approval required)
   - Verify key destruction execution
   - Verify destruction certificate generation
   - Verify user notification
   - Verify audit log entries

2. **Multi-User Isolation**
   - Create two users with separate DEKs
   - Encrypt data for both users
   - Destroy key for user A
   - Verify user A's data is unrecoverable
   - Verify user B's data is still decryptable

3. **HSM Failover**
   - Simulate HSM failure during key destruction
   - Verify failover to backup HSM
   - Verify destruction completes successfully
   - Verify no data loss or key leakage

4. **Performance at Scale**
   - Encrypt 10,000 records with unique DEKs
   - Destroy 1,000 keys in batch
   - Measure: completion time, throughput, error rate
   - Target: < 5 minutes for 1,000 key destruction

### 6.3 Security Testing

**Penetration Testing Scenarios**:

1. **Key Extraction Attempt**
   - Attempt to extract DEK from memory during decryption
   - Attempt to extract DEK from database (should be encrypted)
   - Attempt to export keys from HSM without authorization

2. **Unauthorized Decryption**
   - Attempt to decrypt data without proper authorization
   - Attempt to bypass access controls
   - Attempt to replay old authorization tokens

3. **Key Destruction Bypass**
   - Attempt to recover destroyed keys from backups
   - Attempt to undo key destruction
   - Attempt to decrypt data after reported key destruction

**Expected Results**: All attacks should fail. Any successful attack is a critical security finding requiring immediate remediation.

### 6.4 Compliance Testing

**GDPR Article 17 Compliance Tests**:

1. **30-Day Erasure Deadline**
   - Submit erasure request
   - Verify key destruction within 30 days (or sooner per policy)

2. **Erasure Notification**
   - Submit erasure request
   - Verify data subject receives notification of completion

3. **Recipient Notification (Article 19)**
   - Submit erasure request
   - Verify all data processors are notified of erasure
   - Verify processors confirm they have also erased data

4. **Audit Trail Completeness**
   - Submit erasure request
   - Verify all steps logged in tamper-evident audit trail
   - Verify audit includes: requester, timestamp, key ID, destruction method, certificate

### 6.5 Annual Validation

**Third-Party Audit Requirements**:

Annually, engage independent auditor to verify:

1. **Cryptographic Implementation**
   - Code review of encryption/decryption functions
   - Verification of algorithm standards (AES-256-GCM)
   - Verification of IV uniqueness and randomness

2. **Key Management Practices**
   - HSM configuration audit
   - Access control review
   - Key lifecycle management verification

3. **Destruction Effectiveness**
   - Sample key destruction tests
   - Verification that destroyed keys cannot decrypt data
   - Review of destruction certificates

4. **Compliance Alignment**
   - Review against GDPR Article 17 requirements
   - Review against NIST SP 800-88 standards
   - Review against FIPS 140-2 requirements

**Audit Report**: Must be available to supervisory authority upon request.

---

## 7. Audit Requirements

### 7.1 Audit Logging

**All cryptographic operations must be logged**:

| Event                         | Log Fields                                                      | Retention            |
| ----------------------------- | --------------------------------------------------------------- | -------------------- |
| **Key Generation**            | timestamp, key_id, key_type, operator, HSM_serial               | 7 years              |
| **Key Activation**            | timestamp, key_id, activated_by                                 | 7 years              |
| **Encryption**                | timestamp, key_id, data_category, requester                     | 3 years              |
| **Decryption**                | timestamp, key_id, data_category, requester, access_granted     | 3 years              |
| **Key Access Denied**         | timestamp, key_id, requester, reason                            | 3 years              |
| **Key Destruction**           | timestamp, key_id, destruction_method, operator, certificate_id | Permanent (7+ years) |
| **HSM Administrative Action** | timestamp, action, operator, HSM_serial                         | 7 years              |

**Log Security**:

- Logs stored in WORM (Write Once Read Many) storage
- Logs cryptographically signed or hashed for integrity (prevent tampering)
- Logs backed up to geographically separate location
- Access to logs restricted (DPO, auditors, security team)

**Log Example (JSON)**:

```json
{
  "event_type": "key_destruction",
  "timestamp": "2026-01-17T14:32:01.523Z",
  "key_id": "dek_user_98765",
  "user_id": "user_98765",
  "destruction_method": "hsm_cryptographic_erase",
  "hsm_serial": "HSM-PROD-001",
  "operator": "dpo@example.com",
  "authorization": "erasure_request_req_123456",
  "destruction_certificate_id": "cert_2026_001234",
  "log_signature": "3a8f2e1d...",
  "event_id": "evt_20260117_143201_523"
}
```

### 7.2 Audit Trail Requirements

**Tamper-Evidence**: Use one of:

- Blockchain or distributed ledger for audit logs
- Merkle tree with root hash published externally
- Digital signatures on log entries
- HSM-based log signing

**Audit Trail Contents**:

- Complete history of key lifecycle (generation → destruction)
- All access attempts (successful and failed)
- All administrative actions
- All erasure requests and their outcomes

**Availability**: Audit trail must be available for review by:

- Data Protection Officer (continuous access)
- Internal auditors (scheduled audits)
- External auditors (annual audits)
- Supervisory authority (upon request)
- Data subjects (their own personal data events)

### 7.3 Reporting

**Monthly Report** (Internal):

- Number of keys generated
- Number of keys destroyed
- Number of erasure requests (received, completed, pending)
- Average time to complete erasure
- Failed operations and resolutions

**Annual Report** (DPO/Executive):

- Total keys under management
- Encryption coverage (% of personal data encrypted)
- Key rotation compliance
- Audit findings and remediation
- Third-party audit summary

---

## 8. Implementation Checklist

Use this checklist to verify compliance with this specification:

### 8.1 Cryptographic Implementation

- [ ] AES-256-GCM encryption implemented correctly
- [ ] IV generated using CSRNG, unique per encryption
- [ ] Authentication tags verified before decryption
- [ ] Key size: 256 bits for all DEKs, KEKs, MK
- [ ] Secure random number generator used (FIPS 140-2 approved)
- [ ] Code review completed by security team
- [ ] Unit tests pass (encryption, decryption, tampering detection)

### 8.2 Key Management

- [ ] HSM procured and configured (FIPS 140-2 Level 2+)
- [ ] Master Key generated in HSM, never exported
- [ ] Key Encryption Keys (KEKs) managed in HSM
- [ ] DEKs generated per user or dataset
- [ ] Key hierarchy implemented (MK → KEK → DEK)
- [ ] Key storage database created with encryption at rest
- [ ] Key backup procedures documented and tested
- [ ] Key rotation policy defined and scheduled
- [ ] Access control implemented (RBAC, least privilege)

### 8.3 Destruction Procedures

- [ ] Erasure request workflow implemented
- [ ] Identity verification integrated
- [ ] DPO authorization workflow (if manual approval)
- [ ] HSM key destruction function tested
- [ ] Destruction certificate generation implemented
- [ ] Destruction verification tests pass
- [ ] Audit logging of all destruction events
- [ ] User notification mechanism implemented
- [ ] NIST SP 800-88 compliance verified

### 8.4 Testing and Validation

- [ ] Unit tests pass (100% coverage of crypto functions)
- [ ] Integration tests pass (end-to-end erasure workflow)
- [ ] Security tests pass (penetration testing)
- [ ] Performance tests pass (scalability requirements met)
- [ ] Compliance tests pass (GDPR Article 17 requirements)
- [ ] Third-party security audit completed (annual)
- [ ] Audit findings remediated

### 8.5 Documentation and Training

- [ ] Technical documentation completed (architecture, procedures)
- [ ] Operational runbooks created (key generation, destruction, incident response)
- [ ] Privacy notice updated with crypto-shredding explanation (Appendix D)
- [ ] Staff training completed (developers, operations, DPO)
- [ ] DPO briefed on crypto-shredding capabilities and limitations
- [ ] Supervisory authority notified (if prior consultation required)

### 8.6 Compliance and Audit

- [ ] Article 30 Register updated with crypto-shredding processing
- [ ] DPIA completed for crypto-shredding implementation (Appendix E)
- [ ] Audit logging implemented and tested
- [ ] Audit trail tamper-evidence mechanism implemented
- [ ] Retention policies defined for keys and audit logs
- [ ] Incident response plan includes crypto-shredding scenarios
- [ ] Annual audit scheduled with third-party auditor

---

## 9. Reference Implementations

### 9.1 Python Implementation (Complete Example)

```python
"""
Crypto-Shredding Reference Implementation
GDPR Article 40 Code of Conduct - Appendix F

Dependencies:
  pip install cryptography
"""

from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.backends import default_backend
from cryptography.exceptions import InvalidTag
import os
import json
from datetime import datetime
from typing import Dict, Optional
import uuid

class CryptoShredding:
    """Crypto-shredding implementation per GDPR CoC Appendix F"""

    def __init__(self, kek: bytes):
        """
        Initialize crypto-shredding service

        Args:
            kek: 256-bit Key Encryption Key from HSM
        """
        if len(kek) != 32:
            raise ValueError("KEK must be 256 bits (32 bytes)")
        self.kek = kek
        self.keys = {}  # Simulated key database (use real DB in production)
        self.audit_log = []  # Simulated audit log (use real logging in production)

    def generate_dek(self, user_id: str) -> str:
        """
        Generate a new Data Encryption Key for a user

        Args:
            user_id: Unique identifier for user

        Returns:
            key_id: Unique identifier for the generated key
        """
        # Generate unique key ID
        key_id = f"dek_{user_id}_{uuid.uuid4().hex[:8]}"

        # Generate 256-bit DEK
        dek = os.urandom(32)

        # Encrypt DEK with KEK
        iv = os.urandom(12)
        cipher = Cipher(algorithms.AES(self.kek), modes.GCM(iv), backend=default_backend())
        encryptor = cipher.encryptor()
        encrypted_dek = encryptor.update(dek) + encryptor.finalize()

        # Store encrypted DEK (in production, store in database)
        self.keys[key_id] = {
            'user_id': user_id,
            'encrypted_dek': encrypted_dek,
            'iv': iv,
            'tag': encryptor.tag,
            'state': 'active',
            'created_at': datetime.utcnow().isoformat(),
            'destroyed_at': None
        }

        # Audit log
        self._log_event('key_generation', key_id, user_id, {'key_id': key_id})

        return key_id

    def encrypt_data(self, plaintext: str, key_id: str) -> Dict:
        """
        Encrypt personal data with user's DEK

        Args:
            plaintext: Data to encrypt
            key_id: DEK identifier

        Returns:
            dict with encrypted data, IV, tag
        """
        # Retrieve and decrypt DEK
        dek = self._get_dek(key_id)
        if dek is None:
            raise ValueError(f"Key {key_id} not found or destroyed")

        # Convert string to bytes
        plaintext_bytes = plaintext.encode('utf-8')

        # Generate unique IV
        iv = os.urandom(12)

        # Encrypt with AES-256-GCM
        cipher = Cipher(algorithms.AES(dek), modes.GCM(iv), backend=default_backend())
        encryptor = cipher.encryptor()
        ciphertext = encryptor.update(plaintext_bytes) + encryptor.finalize()

        # Audit log
        self._log_event('encryption', key_id, self.keys[key_id]['user_id'],
                       {'data_size': len(plaintext_bytes)})

        return {
            'encrypted_data': ciphertext.hex(),
            'iv': iv.hex(),
            'tag': encryptor.tag.hex(),
            'key_id': key_id,
            'algorithm': 'AES-256-GCM'
        }

    def decrypt_data(self, encrypted_package: Dict) -> str:
        """
        Decrypt personal data with user's DEK

        Args:
            encrypted_package: dict with encrypted_data, iv, tag, key_id

        Returns:
            plaintext string
        """
        key_id = encrypted_package['key_id']

        # Retrieve and decrypt DEK
        dek = self._get_dek(key_id)
        if dek is None:
            raise ValueError(f"Key {key_id} not found or destroyed - data is permanently inaccessible")

        # Convert hex strings to bytes
        ciphertext = bytes.fromhex(encrypted_package['encrypted_data'])
        iv = bytes.fromhex(encrypted_package['iv'])
        tag = bytes.fromhex(encrypted_package['tag'])

        # Decrypt with AES-256-GCM
        cipher = Cipher(algorithms.AES(dek), modes.GCM(iv, tag), backend=default_backend())
        decryptor = cipher.decryptor()

        try:
            plaintext_bytes = decryptor.update(ciphertext) + decryptor.finalize()
        except InvalidTag:
            raise ValueError("Decryption failed: Authentication tag invalid (tampering detected)")

        # Audit log
        self._log_event('decryption', key_id, self.keys[key_id]['user_id'],
                       {'data_size': len(plaintext_bytes)})

        return plaintext_bytes.decode('utf-8')

    def destroy_key(self, key_id: str, operator: str = 'system') -> Dict:
        """
        Destroy DEK (crypto-shredding) - makes data permanently inaccessible

        Args:
            key_id: DEK identifier to destroy
            operator: Who authorized the destruction

        Returns:
            dict with destruction certificate
        """
        if key_id not in self.keys:
            raise ValueError(f"Key {key_id} not found")

        if self.keys[key_id]['state'] == 'destroyed':
            raise ValueError(f"Key {key_id} already destroyed")

        # Simulate HSM secure key deletion (NIST SP 800-88)
        # In production, this calls HSM API
        self.keys[key_id]['encrypted_dek'] = None  # Destroy encrypted DEK
        self.keys[key_id]['state'] = 'destroyed'
        self.keys[key_id]['destroyed_at'] = datetime.utcnow().isoformat()

        # Generate destruction certificate
        certificate = {
            'certificate_id': f"cert_{uuid.uuid4().hex}",
            'key_id': key_id,
            'user_id': self.keys[key_id]['user_id'],
            'destruction_timestamp': self.keys[key_id]['destroyed_at'],
            'destruction_method': 'cryptographic_erase_nist_sp800_88_purge',
            'operator': operator,
            'hsm_serial': 'HSM-PROD-001',  # In production, from actual HSM
        }

        self.keys[key_id]['destruction_certificate'] = certificate

        # Audit log
        self._log_event('key_destruction', key_id, self.keys[key_id]['user_id'], certificate)

        return certificate

    def _get_dek(self, key_id: str) -> Optional[bytes]:
        """
        Retrieve and decrypt DEK from key store

        Args:
            key_id: DEK identifier

        Returns:
            Plaintext DEK or None if destroyed
        """
        if key_id not in self.keys:
            return None

        key_record = self.keys[key_id]

        if key_record['state'] == 'destroyed':
            return None

        # Decrypt DEK using KEK
        encrypted_dek = key_record['encrypted_dek']
        iv = key_record['iv']
        tag = key_record['tag']

        cipher = Cipher(algorithms.AES(self.kek), modes.GCM(iv, tag), backend=default_backend())
        decryptor = cipher.decryptor()

        try:
            dek = decryptor.update(encrypted_dek) + decryptor.finalize()
            return dek
        except InvalidTag:
            raise ValueError("KEK decryption failed - key corruption or wrong KEK")

    def _log_event(self, event_type: str, key_id: str, user_id: str, details: Dict):
        """Log audit event"""
        event = {
            'event_id': f"evt_{uuid.uuid4().hex}",
            'event_type': event_type,
            'timestamp': datetime.utcnow().isoformat(),
            'key_id': key_id,
            'user_id': user_id,
            'details': details
        }
        self.audit_log.append(event)

    def get_audit_log(self, user_id: Optional[str] = None) -> list:
        """Retrieve audit log, optionally filtered by user"""
        if user_id:
            return [e for e in self.audit_log if e['user_id'] == user_id]
        return self.audit_log


# ============================================================================
# Example Usage
# ============================================================================

def demo_crypto_shredding():
    """Demonstrate crypto-shredding implementation"""

    print("=" * 70)
    print("CRYPTO-SHREDDING DEMONSTRATION")
    print("GDPR Article 40 Code of Conduct - Appendix F")
    print("=" * 70)

    # 1. Initialize with KEK (in production, retrieve from HSM)
    kek = os.urandom(32)  # 256-bit KEK
    cs = CryptoShredding(kek)
    print("\n✓ Crypto-shredding service initialized")

    # 2. Generate DEK for user
    user_id = "user_12345"
    key_id = cs.generate_dek(user_id)
    print(f"✓ Generated DEK for user {user_id}: {key_id}")

    # 3. Encrypt personal data
    personal_data = "john.doe@example.com"
    encrypted = cs.encrypt_data(personal_data, key_id)
    print(f"\n✓ Encrypted personal data:")
    print(f"  Original: {personal_data}")
    print(f"  Encrypted (hex): {encrypted['encrypted_data'][:40]}...")

    # 4. Decrypt data (before key destruction)
    decrypted = cs.decrypt_data(encrypted)
    print(f"\n✓ Decrypted data successfully:")
    print(f"  Decrypted: {decrypted}")
    assert decrypted == personal_data, "Decryption failed!"

    # 5. Simulate erasure request - destroy key
    print(f"\n--- DATA SUBJECT ERASURE REQUEST ---")
    certificate = cs.destroy_key(key_id, operator="dpo@example.com")
    print(f"✓ Key destroyed:")
    print(f"  Certificate ID: {certificate['certificate_id']}")
    print(f"  Timestamp: {certificate['destruction_timestamp']}")
    print(f"  Method: {certificate['destruction_method']}")

    # 6. Attempt decryption after key destruction (should fail)
    print(f"\n--- ATTEMPTING DECRYPTION AFTER KEY DESTRUCTION ---")
    try:
        decrypted_after = cs.decrypt_data(encrypted)
        print(f"✗ ERROR: Decryption succeeded (should have failed!)")
    except ValueError as e:
        print(f"✓ Decryption failed as expected:")
        print(f"  Error: {e}")
        print(f"\n✓ CRYPTO-SHREDDING SUCCESSFUL: Data is permanently inaccessible")

    # 7. Show audit log
    print(f"\n--- AUDIT LOG ---")
    audit_log = cs.get_audit_log(user_id)
    for event in audit_log:
        print(f"[{event['timestamp']}] {event['event_type']} - Key: {event['key_id']}")

    print("\n" + "=" * 70)
    print("DEMONSTRATION COMPLETE")
    print("=" * 70)


if __name__ == "__main__":
    demo_crypto_shredding()
```

### 9.2 Smart Contract Integration (Solidity)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title EncryptedDataStorage
 * @dev Store encrypted personal data with crypto-shredding support
 *
 * GDPR Article 40 Code of Conduct - Appendix F
 *
 * This contract stores only ENCRYPTED data on-chain.
 * Decryption keys are managed off-chain and can be destroyed (crypto-shredding).
 */
contract EncryptedDataStorage {

    struct EncryptedData {
        bytes encryptedData;  // AES-256-GCM encrypted personal data
        bytes32 keyId;        // Reference to off-chain encryption key
        uint256 timestamp;    // When data was stored
        bool exists;          // Flag for existence check
    }

    // Mapping: user address => encrypted data
    mapping(address => EncryptedData) private userData;

    // Events
    event DataStored(address indexed user, bytes32 indexed keyId, uint256 timestamp);
    event DataAccessed(address indexed user, bytes32 indexed keyId);
    event KeyDestroyed(address indexed user, bytes32 indexed keyId, uint256 timestamp);

    /**
     * @dev Store encrypted personal data
     * @param _encryptedData Encrypted data (encrypted off-chain with user's DEK)
     * @param _keyId Reference to off-chain encryption key
     */
    function storeData(bytes calldata _encryptedData, bytes32 _keyId) external {
        userData[msg.sender] = EncryptedData({
            encryptedData: _encryptedData,
            keyId: _keyId,
            timestamp: block.timestamp,
            exists: true
        });

        emit DataStored(msg.sender, _keyId, block.timestamp);
    }

    /**
     * @dev Retrieve encrypted personal data
     * @return encryptedData The encrypted data
     * @return keyId Reference to decryption key (off-chain)
     *
     * NOTE: Decryption must be done off-chain with the DEK.
     * If DEK has been destroyed (crypto-shredding), data is permanently inaccessible.
     */
    function getData() external view returns (bytes memory encryptedData, bytes32 keyId) {
        require(userData[msg.sender].exists, "No data stored for this user");

        EncryptedData memory data = userData[msg.sender];
        return (data.encryptedData, data.keyId);
    }

    /**
     * @dev Record key destruction event (called by off-chain system)
     * @param _user User whose key was destroyed
     * @param _keyId Key identifier that was destroyed
     *
     * NOTE: This is an informational event only. The actual key destruction
     * happens off-chain in the HSM. This event provides an on-chain record
     * of the erasure for transparency.
     */
    function recordKeyDestruction(address _user, bytes32 _keyId) external {
        // In production: require msg.sender == authorized_operator
        require(userData[_user].exists, "No data for this user");
        require(userData[_user].keyId == _keyId, "Key ID mismatch");

        emit KeyDestroyed(_user, _keyId, block.timestamp);

        // Optionally delete the on-chain encrypted data (saves gas)
        // However, even without deletion, data is permanently inaccessible
        // delete userData[_user];
    }
}
```

---

## Document Control

**Version History**:

| Version | Date         | Author                             | Changes                             |
| ------- | ------------ | ---------------------------------- | ----------------------------------- |
| 1.0     | January 2026 | Code of Conduct Drafting Committee | Initial release for CNIL submission |

**Approval**:

- **Drafted by**: GDPR Article 40 Code of Conduct Drafting Committee
- **Technical Review**: [Chief Information Security Officer]
- **Legal Review**: [Data Protection Officer]
- **Approved by**: [To be completed upon CNIL approval]

**Next Review**: January 2027 or upon cryptographic standards updates

---

**End of Appendix F**
