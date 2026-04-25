# Technical Annex B: On-Chain/Off-Chain Data Architecture Patterns

**Code of Conduct Reference**: Section 4
**Version**: 1.0
**Date**: January 2026

---

## 1. Executive Summary

This technical specification defines privacy-preserving architecture patterns for blockchain systems processing personal data. The fundamental principle: **minimize on-chain personal data storage** through hybrid architectures combining blockchain immutability with off-chain flexibility.

---

## 2. Data Classification Framework

### 2.1 Personal Data Taxonomy

**Tier 1: High-Risk Personal Data** (NEVER on-chain)

- Identity documents (passports, drivers licenses)
- Biometric data
- Health records
- Financial account numbers
- Authentication credentials
- Children's personal data
- Special category data (GDPR Article 9)

**Tier 2: Moderate-Risk Personal Data** (Minimize on-chain)

- Names and contact information
- Email addresses
- Phone numbers
- Physical addresses
- Transaction amounts (if linkable to natural persons)
- IP addresses

**Tier 3: Low-Risk Pseudonymous Data** (May be on-chain with controls)

- Wallet addresses (without KYC linkage)
- Transaction hashes
- Block numbers and timestamps
- Token IDs (if not linkable)

**Tier 4: Anonymous/Aggregate Data** (Safe on-chain)

- Aggregate statistics (k-anonymity ≥ 10)
- Truly anonymous data (no re-identification risk)
- Public blockchain metadata
- Protocol parameters

### 2.2 Decision Tree

```
Is the data necessary for blockchain functionality?
├─ NO → Store off-chain
└─ YES → Can it be pseudonymized/minimized?
    ├─ YES → Use PET (ZK-proof, hash commitment)
    └─ NO → Can erasure be achieved via crypto-shredding?
        ├─ YES → Encrypt + on-chain commitment
        └─ NO → Redesign required (likely GDPR incompatible)
```

---

## 3. Architecture Pattern Library

### Pattern 1: Hash Commitment Pattern

**Use Case**: Timestamping, data integrity, without revealing data

**Architecture**:

```
Off-Chain Storage                 On-Chain Storage
┌──────────────────┐             ┌──────────────────┐
│ Personal Data    │             │ Hash Commitment  │
│ {                │             │                  │
│   name: "Alice"  │─────hash───►│ 0xabc123...     │
│   email: "..."   │             │ timestamp: T     │
│   kyc: {...}     │             │                  │
│ }                │             └──────────────────┘
└──────────────────┘
Encrypted with DEK                Immutable, public
Deletable via key                 Does not reveal data
destruction
```

**Implementation**:

```solidity
// Smart contract
contract DataCommitment {
    struct Commitment {
        bytes32 dataHash;
        uint256 timestamp;
        address committer;
    }

    mapping(bytes32 => Commitment) public commitments;

    event DataCommitted(bytes32 indexed commitmentId, bytes32 dataHash);

    function commit(bytes32 dataHash) external returns (bytes32) {
        bytes32 commitmentId = keccak256(abi.encodePacked(
            msg.sender,
            dataHash,
            block.timestamp
        ));

        commitments[commitmentId] = Commitment({
            dataHash: dataHash,
            timestamp: block.timestamp,
            committer: msg.sender
        });

        emit DataCommitted(commitmentId, dataHash);
        return commitmentId;
    }

    function verify(bytes32 commitmentId, bytes memory data)
        external
        view
        returns (bool)
    {
        bytes32 dataHash = keccak256(data);
        return commitments[commitmentId].dataHash == dataHash;
    }
}
```

**Privacy Properties**:

- ✅ Data confidentiality (hash reveals nothing)
- ✅ Integrity verification
- ✅ Timestamp proof
- ✅ Off-chain data deletable
- ✅ GDPR erasure compatible

---

### Pattern 2: Merkle Tree Pattern

**Use Case**: Batch commitments, selective disclosure, privacy-preserving verification

**Architecture**:

```
Off-Chain Database                On-Chain Storage
┌────────────────────┐           ┌──────────────┐
│ Record 1: {data}   │──┐        │              │
├────────────────────┤  │        │ Merkle Root  │
│ Record 2: {data}   │──┼─build─►│   0xdef456   │
├────────────────────┤  │ tree   │              │
│ Record 3: {data}   │──┤        └──────────────┘
├────────────────────┤  │        One hash commits
│ Record 4: {data}   │──┘        to entire dataset
└────────────────────┘

Verification requires:
- Leaf hash
- Merkle proof (sibling hashes)
- Root hash (on-chain)
```

**Implementation**:

```solidity
// Smart contract
contract MerkleCommitment {
    bytes32 public merkleRoot;
    uint256 public commitmentTime;

    event RootUpdated(bytes32 indexed newRoot, uint256 timestamp);

    function updateRoot(bytes32 newRoot) external onlyOwner {
        merkleRoot = newRoot;
        commitmentTime = block.timestamp;
        emit RootUpdated(newRoot, block.timestamp);
    }

    function verifyProof(
        bytes32 leaf,
        bytes32[] memory proof
    ) external view returns (bool) {
        bytes32 computedHash = leaf;

        for (uint256 i = 0; i < proof.length; i++) {
            bytes32 proofElement = proof[i];

            if (computedHash < proofElement) {
                computedHash = keccak256(abi.encodePacked(
                    computedHash, proofElement
                ));
            } else {
                computedHash = keccak256(abi.encodePacked(
                    proofElement, computedHash
                ));
            }
        }

        return computedHash == merkleRoot;
    }
}
```

**Privacy Properties**:

- ✅ Batch efficiency (one root = many records)
- ✅ Selective disclosure (prove membership without revealing others)
- ✅ Scalability (off-chain storage, on-chain verification)
- ✅ GDPR compatible (delete off-chain leaves, root remains)

---

### Pattern 3: Encrypted On-Chain Storage Pattern

**Use Case**: When on-chain storage absolutely necessary (rare)

**Architecture**:

```
┌─────────────────────────────────────┐
│          Blockchain                 │
│                                     │
│  Encrypted Data: {nonce, ciphertext}│
│  Encrypted with DEK                 │
│  DEK stored in HSM (off-chain)      │
└─────────────────────────────────────┘
         │
         │ Upon erasure request
         ▼
┌─────────────────────────────────────┐
│  Destroy DEK in HSM                 │
│  Ciphertext becomes gibberish       │
│  Functional deletion achieved       │
└─────────────────────────────────────┘
```

**Implementation**:

```solidity
// Smart contract
contract EncryptedStorage {
    struct EncryptedData {
        bytes12 nonce;
        bytes ciphertext;
        bytes32 keyId;  // Reference to off-chain key
        uint256 timestamp;
    }

    mapping(address => EncryptedData) public userData;

    event DataStored(address indexed user, bytes32 keyId);
    event KeyDestroyed(bytes32 indexed keyId, uint256 timestamp);

    function storeEncrypted(
        bytes12 nonce,
        bytes memory ciphertext,
        bytes32 keyId
    ) external {
        userData[msg.sender] = EncryptedData({
            nonce: nonce,
            ciphertext: ciphertext,
            keyId: keyId,
            timestamp: block.timestamp
        });

        emit DataStored(msg.sender, keyId);
    }

    // Called by oracle after key destruction
    function recordKeyDestruction(bytes32 keyId) external onlyOracle {
        emit KeyDestroyed(keyId, block.timestamp);
    }
}
```

**Privacy Properties**:

- ⚠️ Data on-chain (gas costs, storage concerns)
- ✅ Confidential while key exists
- ✅ Crypto-shredding compatible
- ⚠️ Encrypted data remains on-chain forever (consider public perception)

**When to Use**: Last resort only, when off-chain alternatives exhausted

---

### Pattern 4: Zero-Knowledge Proof Pattern

**Use Case**: Prove properties without revealing data

**Architecture**:

```
Off-Chain (Prover)                On-Chain (Verifier)
┌───────────────────┐            ┌──────────────────┐
│ Private Data:     │            │ Public Inputs:   │
│ - Age: 25         │──generate─►│ - Min age: 18    │
│ - Name: Alice     │   proof    │                  │
│ - ID: 123         │            │ ZK Proof:        │
└───────────────────┘            │ π (small, ~200b) │
                                 │                  │
Revealed: NOTHING                │ ✓ Verified       │
Proven: age >= 18                └──────────────────┘
```

**Use Cases**:

- Age verification without revealing birthdate
- Balance sufficiency without revealing amount
- Membership proof without revealing identity
- Compliance proof without revealing transaction details

**Example: Age Verification Circuit** (Circom)

```circom
template AgeVerification() {
    signal input birthYear;
    signal input currentYear;
    signal input minAge;

    signal output valid;

    component greaterThan = GreaterEqThan(8);
    greaterThan.in[0] <== currentYear - birthYear;
    greaterThan.in[1] <== minAge;

    valid <== greaterThan.out;
}
```

**Solidity Verifier**:

```solidity
contract AgeVerifier {
    function verifyAge(
        uint[2] memory a,
        uint[2][2] memory b,
        uint[2] memory c,
        uint[1] memory input  // minAge (public input)
    ) public view returns (bool) {
        // Groth16 verification
        return verify(a, b, c, input);
    }

    // Users prove age >= 18 without revealing birthdate
}
```

**Privacy Properties**:

- ✅ Maximum privacy (zero knowledge)
- ✅ Trustless verification
- ✅ No personal data revealed
- ⚠️ Complex implementation
- ⚠️ Circuit design expertise required

---

### Pattern 5: Linked Data Pattern

**Use Case**: Multiple systems, unified identity, flexible data management

**Architecture**:

```
┌──────────────────────────────────────────────────────┐
│                   Blockchain                         │
│                                                      │
│  User ID: 0xabc123                                  │
│  Data Pointer: "did:ipfs:QmXyz..."                 │
└──────────────────────────────────────────────────────┘
                      │
                      │ resolves to
                      ▼
┌──────────────────────────────────────────────────────┐
│             Off-Chain Storage (IPFS/DB)              │
│                                                      │
│  DID Document:                                       │
│  {                                                   │
│    "id": "did:ipfs:QmXyz",                          │
│    "profile": "encrypted-url",                       │
│    "kyc": "encrypted-url",                           │
│    "publicKey": "0x..."                             │
│  }                                                   │
└──────────────────────────────────────────────────────┘
```

**Implementation**:

```solidity
// Smart contract - DID Registry
contract DIDRegistry {
    mapping(address => string) public didDocuments;

    event DIDRegistered(address indexed user, string didUri);
    event DIDUpdated(address indexed user, string newDidUri);
    event DIDRevoked(address indexed user, uint256 timestamp);

    function registerDID(string memory didUri) external {
        require(bytes(didDocuments[msg.sender]).length == 0, "Already registered");
        didDocuments[msg.sender] = didUri;
        emit DIDRegistered(msg.sender, didUri);
    }

    function updateDID(string memory newDidUri) external {
        require(bytes(didDocuments[msg.sender]).length > 0, "Not registered");
        didDocuments[msg.sender] = newDidUri;
        emit DIDUpdated(msg.sender, newDidUri);
    }

    function revokeDID() external {
        delete didDocuments[msg.sender];
        emit DIDRevoked(msg.sender, block.timestamp);
    }
}
```

**Privacy Properties**:

- ✅ Flexible data updates (change off-chain pointer)
- ✅ User-controlled identity
- ✅ GDPR erasure compatible (delete off-chain data, revoke DID)
- ✅ Interoperability (W3C DID standard)

---

## 4. Architecture Selection Matrix

| Use Case                     | Recommended Pattern  | Privacy Level | Complexity | GDPR Erasure         |
| ---------------------------- | -------------------- | ------------- | ---------- | -------------------- |
| KYC verification             | Hash Commitment      | High          | Low        | ✅ Full              |
| Batch document timestamps    | Merkle Tree          | High          | Medium     | ✅ Full              |
| Decentralized identity       | Linked Data (DID)    | High          | Medium     | ✅ Full              |
| Age/eligibility verification | Zero-Knowledge Proof | Maximum       | High       | ✅ No data stored    |
| Data portability records     | Off-chain DB + hash  | High          | Low        | ✅ Full              |
| Transaction metadata         | Encrypted On-Chain   | Medium        | Medium     | ⚠️ Crypto-shred only |
| Public compliance status     | On-chain (minimal)   | Low           | Low        | ❌ Immutable         |

---

## 5. Anti-Patterns (DO NOT USE)

### ❌ Anti-Pattern 1: Unencrypted PII On-Chain

```solidity
// NEVER DO THIS
contract BadExample {
    struct User {
        string name;           // ❌ PII on-chain
        string email;          // ❌ PII on-chain
        string ssn;            // ❌ HIGHLY SENSITIVE on-chain
        uint256 birthdate;     // ❌ Special category data
    }

    mapping(address => User) public users;  // ❌ Public visibility
}
```

**Why Bad**:

- ❌ Irreversible data exposure
- ❌ Cannot satisfy erasure requests
- ❌ Public blockchain = worldwide publication
- ❌ Regulatory non-compliance
- ❌ Reputational damage

---

### ❌ Anti-Pattern 2: Pseudonymous Data Without Safeguards

```solidity
// RISKY - appears safe but isn't
contract RiskyExample {
    // Wallet addresses seem pseudonymous...
    mapping(address => uint256) public balances;

    // But combined with transaction patterns...
    event Transfer(address indexed from, address indexed to, uint256 amount);

    // And off-chain KYC linkage...
    // Becomes personally identifiable!
}
```

**Why Risky**:

- ⚠️ Pseudonymous ≠ Anonymous
- ⚠️ Transaction graph analysis enables re-identification
- ⚠️ Off-chain KYC creates linkage
- ⚠️ Behavioral patterns reveal identity

**Mitigation**: Treat all wallet addresses as personal data when KYC collected

---

### ❌ Anti-Pattern 3: Event Logs with PII

```solidity
// PROBLEMATIC
contract ProblematicExample {
    // Events are permanent, cannot be deleted
    event UserRegistered(
        address indexed user,
        string name,      // ❌ PII in event
        string email      // ❌ PII in event
    );

    function register(string memory name, string memory email) external {
        // ... storage ...
        emit UserRegistered(msg.sender, name, email);  // ❌ Irreversible
    }
}
```

**Why Problematic**:

- ❌ Events cannot be deleted (part of blockchain history)
- ❌ Indexed by block explorers
- ❌ Exposed via JSON-RPC APIs
- ❌ No crypto-shredding possible for events

**Mitigation**: Emit identifiers only, store PII off-chain

```solidity
// BETTER
event UserRegistered(
    address indexed user,
    bytes32 indexed profileHash  // ✅ Hash only
);
```

---

## 6. Implementation Checklist

### Pre-Development

- [ ] Classify all data per Tier 1-4 taxonomy
- [ ] Complete data flow mapping (on-chain vs off-chain)
- [ ] Identify personal data categories per GDPR Article 4(1)
- [ ] Conduct necessity assessment for any on-chain personal data
- [ ] Select appropriate architecture pattern from library
- [ ] Complete smart contract DPIA (CoC Requirement 6.1)

### Development

- [ ] Implement chosen architecture pattern
- [ ] Minimize event log data (identifiers only, no PII)
- [ ] Implement access controls for sensitive functions
- [ ] Add crypto-shredding for any encrypted on-chain data
- [ ] Document on-chain/off-chain data mappings
- [ ] Implement off-chain deletion procedures

### Testing

- [ ] Verify no PII in transaction data
- [ ] Verify no PII in event logs
- [ ] Test erasure procedures (off-chain deletion + key destruction)
- [ ] Test data subject access request (export all on-chain + off-chain)
- [ ] Penetration test for re-identification risks
- [ ] Gas cost analysis (on-chain storage expensive)

### Audit & Deployment

- [ ] Third-party privacy audit (CoC Requirement 6.2)
- [ ] Security audit (separate from privacy)
- [ ] Testnet deployment and validation
- [ ] Mainnet deployment with monitoring
- [ ] Update ROPA with new processing activities
- [ ] Update privacy notice with on-chain disclosures

---

## 7. Reference Implementations

### Example 1: KYC System (Hash Commitment Pattern)

**Requirements**:

- Store KYC status on-chain for compliance verification
- Keep PII off-chain for privacy and erasure
- Enable auditor verification without revealing PII

**Solution**:

```solidity
// On-Chain: KYC Status Contract
contract KYCRegistry {
    enum KYCStatus { None, Pending, Approved, Rejected, Revoked }

    struct KYCRecord {
        KYCStatus status;
        bytes32 kycHash;      // Hash of off-chain KYC data
        uint256 approvalDate;
        address approver;
    }

    mapping(address => KYCRecord) public kycRecords;

    event KYCSubmitted(address indexed user, bytes32 kycHash);
    event KYCApproved(address indexed user, uint256 timestamp);

    function submitKYC(bytes32 kycHash) external {
        kycRecords[msg.sender] = KYCRecord({
            status: KYCStatus.Pending,
            kycHash: kycHash,
            approvalDate: 0,
            approver: address(0)
        });

        emit KYCSubmitted(msg.sender, kycHash);
    }

    function approveKYC(address user) external onlyApprover {
        kycRecords[user].status = KYCStatus.Approved;
        kycRecords[user].approvalDate = block.timestamp;
        kycRecords[user].approver = msg.sender;

        emit KYCApproved(user, block.timestamp);
    }

    function isKYCApproved(address user) external view returns (bool) {
        return kycRecords[user].status == KYCStatus.Approved;
    }
}
```

**Off-Chain: Encrypted Database**

```json
{
  "user_address": "0xabc123",
  "kyc_hash": "0xdef456", // Matches on-chain hash
  "encrypted_data": {
    "nonce": "random12bytes",
    "ciphertext": "encrypted_kyc_documents",
    "dek_id": "key-uuid-in-hsm"
  },
  "original_data_hash": "sha256(...)", // For integrity
  "created_at": "2026-01-15T10:00:00Z"
}
```

**Erasure Procedure**:

1. User requests KYC data deletion
2. Verify identity
3. Destroy DEK in HSM (renders encrypted_data gibberish)
4. Optionally: revoke on-chain KYC status
5. On-chain kycHash remains (doesn't reveal PII)
6. Generate destruction certificate

---

### Example 2: NFT Marketplace (Merkle Tree Pattern)

**Requirements**:

- Track NFT ownership on-chain
- Store NFT metadata (may contain personal data: names, images)
- Enable metadata updates and deletion

**Solution**:

```solidity
// On-Chain: NFT Contract
contract PrivacyNFT is ERC721 {
    struct TokenMetadata {
        bytes32 metadataRoot;     // Merkle root of metadata
        string metadataURI;       // Off-chain storage pointer
        uint256 lastUpdated;
    }

    mapping(uint256 => TokenMetadata) public tokenMetadata;

    event MetadataUpdated(uint256 indexed tokenId, bytes32 newRoot);

    function updateMetadata(
        uint256 tokenId,
        bytes32 newRoot,
        string memory newURI
    ) external {
        require(ownerOf(tokenId) == msg.sender, "Not owner");

        tokenMetadata[tokenId] = TokenMetadata({
            metadataRoot: newRoot,
            metadataURI: newURI,
            lastUpdated: block.timestamp
        });

        emit MetadataUpdated(tokenId, newRoot);
    }

    function verifyMetadata(
        uint256 tokenId,
        bytes memory metadata,
        bytes32[] memory proof
    ) external view returns (bool) {
        bytes32 leaf = keccak256(metadata);
        bytes32 root = tokenMetadata[tokenId].metadataRoot;

        return verifyMerkleProof(leaf, proof, root);
    }
}
```

**Off-Chain: IPFS + Database**

- Store full metadata on IPFS (decentralized, content-addressed)
- Store encrypted personal data in database with crypto-shredding
- On-chain merkleRoot commits to metadata integrity

---

## 8. GDPR Compliance Matrix

| Pattern            | Erasure Method           | Rectification              | Portability           | Data Min.    |
| ------------------ | ------------------------ | -------------------------- | --------------------- | ------------ |
| Hash Commitment    | Delete off-chain data    | Update off-chain, new hash | Export off-chain data | ✅ Excellent |
| Merkle Tree        | Delete leaf, update root | Update leaf, new root      | Export leaves         | ✅ Excellent |
| Encrypted On-Chain | Crypto-shred key         | Not possible (immutable)   | Export + decrypt      | ⚠️ Medium    |
| ZK Proof           | No storage (prove only)  | N/A                        | Export witness data   | ✅ Perfect   |
| Linked Data        | Revoke DID, delete data  | Update DID document        | Export via DID        | ✅ Excellent |

---

## 9. Performance Considerations

### Gas Costs (Ethereum Mainnet estimates)

| Operation                  | Pattern            | Gas Cost | USD @ 30 gwei |
| -------------------------- | ------------------ | -------- | ------------- |
| Store 32-byte hash         | Hash Commitment    | ~20,000  | ~$2           |
| Store Merkle root          | Merkle Tree        | ~20,000  | ~$2           |
| Store encrypted data (1KB) | Encrypted On-Chain | ~600,000 | ~$60          |
| Verify ZK proof            | Zero-Knowledge     | ~250,000 | ~$25          |
| Update DID pointer         | Linked Data        | ~25,000  | ~$2.50        |

**Recommendation**: Prefer off-chain storage patterns (Hash Commitment, Merkle Tree, Linked Data) for cost efficiency

### Scalability

| Pattern            | Scalability | Limitation                      |
| ------------------ | ----------- | ------------------------------- |
| Hash Commitment    | Excellent   | One transaction per commitment  |
| Merkle Tree        | Excellent   | Batches unlimited records       |
| Encrypted On-Chain | Poor        | Block gas limit constraints     |
| ZK Proof           | Good        | Proof generation time (seconds) |
| Linked Data        | Excellent   | Off-chain storage unlimited     |

---

## 10. Conclusion

**Golden Rules**:

1. **Default to off-chain**: Store personal data off-chain unless technically impossible
2. **Use commitments**: On-chain hashes commit to off-chain data
3. **Enable erasure**: Crypto-shredding or true deletion must be possible
4. **Minimize events**: No PII in event logs
5. **Test erasure**: Verify data inaccessibility post-deletion

**Pattern Selection Priority**:

1. Hash Commitment or Merkle Tree (first choice)
2. Linked Data / DID (for identity systems)
3. Zero-Knowledge Proof (maximum privacy)
4. Encrypted On-Chain (last resort only)

---

**Document Control**:

- Version: 1.0
- Date: January 2026
- Author: Halogate Architecture Team
- Review: Annual
- Contact: architecture@halogate.io
