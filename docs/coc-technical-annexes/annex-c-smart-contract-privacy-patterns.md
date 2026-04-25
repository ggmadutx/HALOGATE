# Technical Annex C: Smart Contract Privacy Design Patterns

**Code of Conduct Reference**: Section 6
**Version**: 1.0
**Date**: January 2026

---

## 1. Privacy-by-Design Principles for Smart Contracts

### Core Principles

1. **Data Minimization**: Minimize personal data in contract storage and events
2. **Purpose Limitation**: Process only data necessary for contract function
3. **Access Control**: Restrict sensitive functions to authorized addresses
4. **Event Hygiene**: Never emit PII in events (permanent, cannot delete)
5. **Emergency Controls**: Implement pause/upgrade for privacy incidents
6. **Storage Awareness**: Every storage slot costs gas and is permanent

---

## 2. Pattern Library

### Pattern 1: Private Ownership with Public Verification

**Problem**: ERC-721 NFTs expose owner addresses publicly

**Privacy-Preserving Solution**: Commitment-based ownership

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PrivateNFT {
    struct OwnershipCommitment {
        bytes32 commitment;  // keccak256(owner || salt)
        uint256 timestamp;
    }

    mapping(uint256 => OwnershipCommitment) public tokenCommitments;

    event OwnershipTransferred(
        uint256 indexed tokenId,
        bytes32 newCommitment,  // No owner address!
        uint256 timestamp
    );

    function transferWithCommitment(
        uint256 tokenId,
        bytes32 newCommitment,
        address currentOwner,
        bytes32 salt,
        bytes memory signature
    ) external {
        // Verify current owner via commitment
        bytes32 currentCommitment = keccak256(abi.encodePacked(
            currentOwner,
            salt
        ));
        require(
            tokenCommitments[tokenId].commitment == currentCommitment,
            "Invalid ownership proof"
        );

        // Verify signature
        require(
            verifySignature(tokenId, newCommitment, currentOwner, signature),
            "Invalid signature"
        );

        // Update commitment (hide new owner)
        tokenCommitments[tokenId] = OwnershipCommitment({
            commitment: newCommitment,
            timestamp: block.timestamp
        });

        emit OwnershipTransferred(tokenId, newCommitment, block.timestamp);
    }

    function proveOwnership(
        uint256 tokenId,
        address owner,
        bytes32 salt
    ) external view returns (bool) {
        bytes32 commitment = keccak256(abi.encodePacked(owner, salt));
        return tokenCommitments[tokenId].commitment == commitment;
    }

    // Internal signature verification
    function verifySignature(
        uint256 tokenId,
        bytes32 newCommitment,
        address signer,
        bytes memory signature
    ) internal pure returns (bool) {
        bytes32 messageHash = keccak256(abi.encodePacked(
            tokenId,
            newCommitment
        ));
        bytes32 ethSignedHash = keccak256(abi.encodePacked(
            "\x19Ethereum Signed Message:\n32",
            messageHash
        ));

        address recovered = recoverSigner(ethSignedHash, signature);
        return recovered == signer;
    }

    function recoverSigner(
        bytes32 ethSignedHash,
        bytes memory signature
    ) internal pure returns (address) {
        require(signature.length == 65, "Invalid signature length");

        bytes32 r;
        bytes32 s;
        uint8 v;

        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }

        return ecrecover(ethSignedHash, v, r, s);
    }
}
```

**Privacy Properties**:

- ✅ Owner addresses not publicly visible
- ✅ Ownership verifiable by owner (via salt reveal)
- ✅ Transfer history private
- ⚠️ Requires salt management (off-chain storage)

---

### Pattern 2: Pausable for Privacy Emergencies

**Problem**: Cannot stop smart contract after privacy breach discovered

**Solution**: Circuit breaker pattern

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

contract PrivacyEmergency is Pausable, AccessControl {
    bytes32 public constant PRIVACY_OFFICER_ROLE = keccak256("PRIVACY_OFFICER");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER");

    struct EmergencyPause {
        uint256 pausedAt;
        string reason;
        address pausedBy;
        bool isPrivacyIncident;
    }

    EmergencyPause public lastPause;

    event PrivacyIncidentPause(
        address indexed pausedBy,
        string reason,
        uint256 timestamp
    );

    event PrivacyIncidentResolved(
        address indexed resolvedBy,
        string resolution,
        uint256 timestamp
    );

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(PRIVACY_OFFICER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);
    }

    function pauseForPrivacyIncident(string memory reason)
        external
        onlyRole(PAUSER_ROLE)
    {
        _pause();

        lastPause = EmergencyPause({
            pausedAt: block.timestamp,
            reason: reason,
            pausedBy: msg.sender,
            isPrivacyIncident: true
        });

        emit PrivacyIncidentPause(msg.sender, reason, block.timestamp);
    }

    function resolveAndUnpause(string memory resolution)
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
    {
        require(paused(), "Not paused");

        _unpause();

        emit PrivacyIncidentResolved(msg.sender, resolution, block.timestamp);
    }

    // Example protected function
    function processPersonalData(bytes memory data)
        external
        whenNotPaused  // ✅ Pauses if privacy incident
    {
        // ... processing logic ...
    }
}
```

**Privacy Properties**:

- ✅ Emergency stop for privacy breaches
- ✅ Role-based authorization (multi-sig recommended)
- ✅ Audit trail of privacy incidents
- ✅ Graceful degradation

---

### Pattern 3: Minimal Event Pattern

**Problem**: Events are permanent and cannot be deleted

**Solution**: Emit identifiers only, store PII off-chain

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MinimalEvents {
    // ❌ BAD: Emitting PII
    // event UserRegistered(address indexed user, string name, string email);

    // ✅ GOOD: Emit identifiers only
    event UserRegistered(
        address indexed user,
        bytes32 indexed profileHash,  // Hash of off-chain profile
        uint256 timestamp
    );

    event ProfileUpdated(
        address indexed user,
        bytes32 indexed oldHash,
        bytes32 indexed newHash,
        uint256 timestamp
    );

    mapping(address => bytes32) public profileHashes;

    function register(bytes32 profileHash) external {
        require(profileHashes[msg.sender] == bytes32(0), "Already registered");

        profileHashes[msg.sender] = profileHash;

        emit UserRegistered(msg.sender, profileHash, block.timestamp);
    }

    function updateProfile(bytes32 newProfileHash) external {
        bytes32 oldHash = profileHashes[msg.sender];
        require(oldHash != bytes32(0), "Not registered");

        profileHashes[msg.sender] = newProfileHash;

        emit ProfileUpdated(msg.sender, oldHash, newProfileHash, block.timestamp);
    }

    // Off-chain system maintains mapping:
    // profileHash => encrypted PII
    // On erasure request: delete off-chain data, hash becomes meaningless
}
```

**Privacy Properties**:

- ✅ No PII in events
- ✅ Events remain useful for indexing
- ✅ GDPR erasure compatible (delete off-chain data)
- ✅ Block explorers don't expose PII

---

### Pattern 4: Access Control for Personal Data

**Problem**: Public functions expose personal data to anyone

**Solution**: Granular access controls

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

contract PrivacyAccessControl is AccessControl {
    bytes32 public constant DATA_CONTROLLER_ROLE = keccak256("DATA_CONTROLLER");
    bytes32 public constant DATA_PROCESSOR_ROLE = keccak256("DATA_PROCESSOR");
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR");

    struct SensitiveData {
        bytes32 dataHash;
        address dataSubject;
        uint256 timestamp;
        bool deleted;  // Soft delete flag
    }

    mapping(bytes32 => SensitiveData) private sensitiveData;

    event DataAccessed(
        address indexed accessor,
        bytes32 indexed dataId,
        string purpose,
        uint256 timestamp
    );

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(DATA_CONTROLLER_ROLE, msg.sender);
    }

    // Only data controller can write data
    function storeData(
        bytes32 dataId,
        bytes32 dataHash,
        address dataSubject
    ) external onlyRole(DATA_CONTROLLER_ROLE) {
        sensitiveData[dataId] = SensitiveData({
            dataHash: dataHash,
            dataSubject: dataSubject,
            timestamp: block.timestamp,
            deleted: false
        });
    }

    // Data subject or authorized processor can read
    function getData(bytes32 dataId, string memory purpose)
        external
        returns (bytes32)
    {
        SensitiveData storage data = sensitiveData[dataId];

        require(!data.deleted, "Data deleted");

        // Authorization check
        require(
            msg.sender == data.dataSubject ||  // Data subject
            hasRole(DATA_PROCESSOR_ROLE, msg.sender) ||  // Processor
            hasRole(AUDITOR_ROLE, msg.sender),  // Auditor
            "Unauthorized access"
        );

        // Audit log
        emit DataAccessed(msg.sender, dataId, purpose, block.timestamp);

        return data.dataHash;
    }

    // Data subject can request deletion
    function deleteData(bytes32 dataId) external {
        SensitiveData storage data = sensitiveData[dataId];

        require(
            msg.sender == data.dataSubject ||
            hasRole(DATA_CONTROLLER_ROLE, msg.sender),
            "Unauthorized"
        );

        data.deleted = true;  // Soft delete (immutable blockchain)

        // Actual data deletion happens off-chain via crypto-shredding
    }
}
```

**Privacy Properties**:

- ✅ Role-based access control (RBAC)
- ✅ Purpose logging for accountability
- ✅ Data subject self-service
- ✅ Audit trail for DPA inspections

---

### Pattern 5: Upgradeable for Privacy Fixes

**Problem**: Cannot fix privacy bugs in immutable contracts

**Solution**: Proxy pattern with privacy safeguards

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

contract PrivacyUpgradeable is UUPSUpgradeable, OwnableUpgradeable {
    struct PrivacyConfig {
        uint256 version;
        string changeReason;
        uint256 upgradeTimestamp;
        address upgradedBy;
    }

    PrivacyConfig public privacyConfig;

    event PrivacyUpgradeProposed(
        address indexed proposer,
        address newImplementation,
        string reason,
        uint256 timestamp
    );

    event PrivacyUpgradeExecuted(
        address indexed executor,
        address newImplementation,
        uint256 version,
        uint256 timestamp
    );

    function initialize() public initializer {
        __Ownable_init();
        __UUPSUpgradeable_init();

        privacyConfig = PrivacyConfig({
            version: 1,
            changeReason: "Initial deployment",
            upgradeTimestamp: block.timestamp,
            upgradedBy: msg.sender
        });
    }

    // Only owner can upgrade (should be multi-sig or DAO)
    function _authorizeUpgrade(address newImplementation)
        internal
        override
        onlyOwner
    {}

    function upgradeForPrivacyFix(
        address newImplementation,
        string memory reason
    ) external onlyOwner {
        emit PrivacyUpgradeProposed(
            msg.sender,
            newImplementation,
            reason,
            block.timestamp
        );

        // Upgrade via UUPS pattern
        _upgradeTo Address(newImplementation);

        privacyConfig = PrivacyConfig({
            version: privacyConfig.version + 1,
            changeReason: reason,
            upgradeTimestamp: block.timestamp,
            upgradedBy: msg.sender
        });

        emit PrivacyUpgradeExecuted(
            msg.sender,
            newImplementation,
            privacyConfig.version,
            block.timestamp
        );
    }

    // Example: Privacy-sensitive storage
    mapping(address => bytes32) private userDataHashes;

    function storeData(bytes32 dataHash) external {
        userDataHashes[msg.sender] = dataHash;
    }

    function getData() external view returns (bytes32) {
        return userDataHashes[msg.sender];
    }

    // If privacy bug found, can upgrade to new implementation
    // Storage remains (persistent across upgrades)
}
```

**Privacy Properties**:

- ✅ Bug fixes possible (unlike immutable contracts)
- ✅ Transparency (upgrade events logged)
- ✅ Governance (multi-sig recommended for upgrades)
- ⚠️ Centralization risk (upgrade authority must be trusted)

**Best Practice**: Use DAO or multi-sig for upgrade authorization

---

### Pattern 6: Zero-Knowledge Proof Integration

**Problem**: Need to verify properties without revealing data

**Solution**: On-chain ZK verifier

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Interface for Groth16 verifier (generated by snarkjs)
interface IGroth16Verifier {
    function verifyProof(
        uint[2] calldata _pA,
        uint[2][2] calldata _pB,
        uint[2] calldata _pC,
        uint[1] calldata _pubSignals
    ) external view returns (bool);
}

contract ZKPrivacyVerification {
    IGroth16Verifier public verifier;

    enum VerificationType {
        AgeVerification,
        BalanceSufficiency,
        MembershipProof,
        ComplianceProof
    }

    struct VerificationRecord {
        VerificationType verificationType;
        uint256 timestamp;
        bool verified;
    }

    mapping(address => mapping(VerificationType => VerificationRecord))
        public verifications;

    event PrivacyProofVerified(
        address indexed user,
        VerificationType indexed verificationType,
        uint256 timestamp
    );

    constructor(address _verifier) {
        verifier = IGroth16Verifier(_verifier);
    }

    // Example: Verify age >= 18 without revealing birthdate
    function verifyAge(
        uint[2] calldata _pA,
        uint[2][2] calldata _pB,
        uint[2] calldata _pC,
        uint[1] calldata _pubSignals  // minAge (18)
    ) external {
        require(
            verifier.verifyProof(_pA, _pB, _pC, _pubSignals),
            "Invalid proof"
        );

        verifications[msg.sender][VerificationType.AgeVerification] =
            VerificationRecord({
                verificationType: VerificationType.AgeVerification,
                timestamp: block.timestamp,
                verified: true
            });

        emit PrivacyProofVerified(
            msg.sender,
            VerificationType.AgeVerification,
            block.timestamp
        );
    }

    // Check if user has valid age verification
    function isAgeVerified(address user) external view returns (bool) {
        VerificationRecord memory record =
            verifications[user][VerificationType.AgeVerification];

        // Verification valid for 1 year
        return record.verified &&
            block.timestamp < record.timestamp + 365 days;
    }

    // Example usage: Restrict function to age-verified users
    modifier onlyAgeVerified() {
        require(
            this.isAgeVerified(msg.sender),
            "Age verification required"
        );
        _;
    }

    function restrictedFunction() external onlyAgeVerified {
        // ... function logic requiring age verification ...
    }
}
```

**Privacy Properties**:

- ✅ Maximum privacy (zero knowledge)
- ✅ No personal data stored
- ✅ Trustless verification
- ✅ Composable (use across contracts)

**Circom Circuit** (off-chain, generates proof):

```circom
pragma circom 2.0.0;

include "circomlib/comparators.circom";

template AgeVerification() {
    signal input birthYear;      // Private
    signal input currentYear;    // Private
    signal input minAge;         // Public

    signal output valid;

    component gte = GreaterEqThan(32);
    gte.in[0] <== currentYear - birthYear;
    gte.in[1] <== minAge;

    valid <== gte.out;

    // Constraint: valid must be 1
    valid === 1;
}

component main {public [minAge]} = AgeVerification();
```

---

### Pattern 7: Data Subject Rights Interface

**Problem**: GDPR requires data subject rights (access, deletion, portability)

**Solution**: Standardized rights interface

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IGDPR {
    // Article 15: Right of access
    function getMyData() external view returns (bytes32[] memory);

    // Article 16: Right to rectification
    function rectifyMyData(bytes32 newDataHash) external;

    // Article 17: Right to erasure
    function eraseMyData() external;

    // Article 20: Right to data portability
    function exportMyData() external view returns (bytes memory);

    // Article 21: Right to object
    function objectToProcessing(string memory objectionReason) external;
}

contract GDPRCompliant is IGDPR {
    struct UserData {
        bytes32 dataHash;
        bool deleted;
        bool objected;
        string objectionReason;
        uint256 createdAt;
        uint256 updatedAt;
    }

    mapping(address => UserData) private userData;

    event DataAccess(address indexed user, uint256 timestamp);
    event DataRectified(address indexed user, bytes32 newHash, uint256 timestamp);
    event DataErased(address indexed user, uint256 timestamp);
    event DataExported(address indexed user, uint256 timestamp);
    event ProcessingObjection(address indexed user, string reason, uint256 timestamp);

    // Right of access (Article 15)
    function getMyData() external view override returns (bytes32[] memory) {
        UserData storage data = userData[msg.sender];
        require(!data.deleted, "Data has been erased");

        bytes32[] memory result = new bytes32[](1);
        result[0] = data.dataHash;

        return result;
    }

    // Right to rectification (Article 16)
    function rectifyMyData(bytes32 newDataHash) external override {
        UserData storage data = userData[msg.sender];
        require(!data.deleted, "Data has been erased");

        data.dataHash = newDataHash;
        data.updatedAt = block.timestamp;

        emit DataRectified(msg.sender, newDataHash, block.timestamp);
    }

    // Right to erasure (Article 17)
    function eraseMyData() external override {
        UserData storage data = userData[msg.sender];
        require(!data.deleted, "Already erased");

        data.deleted = true;
        data.dataHash = bytes32(0);  // Clear on-chain reference

        emit DataErased(msg.sender, block.timestamp);

        // Off-chain: trigger crypto-shredding via event monitoring
    }

    // Right to data portability (Article 20)
    function exportMyData() external view override returns (bytes memory) {
        UserData storage data = userData[msg.sender];
        require(!data.deleted, "Data has been erased");

        // Return structured data for portability
        return abi.encode(
            data.dataHash,
            data.createdAt,
            data.updatedAt,
            data.objected,
            data.objectionReason
        );
    }

    // Right to object (Article 21)
    function objectToProcessing(string memory objectionReason)
        external
        override
    {
        UserData storage data = userData[msg.sender];
        require(!data.deleted, "Data has been erased");

        data.objected = true;
        data.objectionReason = objectionReason;

        emit ProcessingObjection(msg.sender, objectionReason, block.timestamp);

        // Application logic must respect objection flag
    }

    // Internal: Check if processing allowed
    function _canProcess(address user) internal view returns (bool) {
        UserData storage data = userData[user];
        return !data.deleted && !data.objected;
    }
}
```

**Privacy Properties**:

- ✅ Standardized GDPR rights interface
- ✅ Self-service for data subjects
- ✅ Audit trail of rights exercises
- ✅ Composable (other contracts can check objection status)

---

## 3. Privacy DPIA Checklist for Smart Contracts

### Pre-Deployment Assessment

- [ ] **Necessity**: Is smart contract processing necessary for business purpose?
- [ ] **Proportionality**: Is personal data processing proportionate to purpose?
- [ ] **Data Minimization**: Minimized on-chain personal data?
- [ ] **Legal Basis**: Identified legal basis per GDPR Article 6?
- [ ] **Storage**: Personal data stored off-chain where possible?
- [ ] **Events**: No PII in event logs?
- [ ] **Access Controls**: Sensitive functions restricted?
- [ ] **Erasure**: Deletion mechanism implemented (soft delete or crypto-shredding)?
- [ ] **Rights**: Data subject rights interface implemented?
- [ ] **Emergency**: Pause mechanism for privacy incidents?
- [ ] **Upgrades**: Upgrade path for privacy fixes?
- [ ] **Audit**: Third-party audit completed?

### Risk Assessment

- [ ] **Re-identification Risk**: Assessed pseudonymous data re-identification risk?
- [ ] **Transaction Analysis**: Considered transaction graph analysis risks?
- [ ] **Event Indexing**: Considered block explorer PII exposure?
- [ ] **Front-Running**: Assessed privacy leakage via mempool monitoring?
- [ ] **Gas Analysis**: Considered gas usage pattern fingerprinting?

### Documentation

- [ ] **DPIA Document**: Completed smart contract DPIA?
- [ ] **Data Flow Diagram**: Mapped personal data flows?
- [ ] **Controller/Processor**: Determined GDPR roles?
- [ ] **ROPA Entry**: Updated Records of Processing Activities?
- [ ] **Privacy Notice**: Updated user-facing privacy notice?

---

## 4. Testing Procedures

### Privacy Unit Tests

```javascript
// Example test: Verify no PII in events
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MinimalEvents Privacy Tests", function () {
  it("Should not emit PII in registration event", async function () {
    const MinimalEvents = await ethers.getContractFactory("MinimalEvents");
    const contract = await MinimalEvents.deploy();

    const profileHash = ethers.utils.id("user-profile-data");

    const tx = await contract.register(profileHash);
    const receipt = await tx.wait();

    // Get event
    const event = receipt.events.find((e) => e.event === "UserRegistered");

    // Assert: Only hash emitted, no PII
    expect(event.args.profileHash).to.equal(profileHash);
    expect(event.args.user).to.be.properAddress; // Address OK
    expect(event.args).to.not.have.property("name"); // No name!
    expect(event.args).to.not.have.property("email"); // No email!
  });

  it("Should support data erasure", async function () {
    const [owner] = await ethers.getSigners();
    const MinimalEvents = await ethers.getContractFactory("MinimalEvents");
    const contract = await MinimalEvents.deploy();

    const profileHash = ethers.utils.id("user-profile-data");
    await contract.register(profileHash);

    // Simulate erasure
    await contract.updateProfile(ethers.constants.HashZero);

    const storedHash = await contract.profileHashes(owner.address);
    expect(storedHash).to.equal(ethers.constants.HashZero);
  });
});
```

### Privacy Integration Tests

```javascript
describe("End-to-End Privacy Tests", function () {
  it("Should support complete GDPR rights lifecycle", async function () {
    const [user] = await ethers.getSigners();
    const contract = await deployGDPRCompliantContract();

    // 1. Store data
    const dataHash = ethers.utils.id("personal-data");
    await contract.connect(user).storeData(dataHash);

    // 2. Access data (Article 15)
    const retrieved = await contract.connect(user).getMyData();
    expect(retrieved[0]).to.equal(dataHash);

    // 3. Rectify data (Article 16)
    const newHash = ethers.utils.id("updated-data");
    await contract.connect(user).rectifyMyData(newHash);

    // 4. Export data (Article 20)
    const exported = await contract.connect(user).exportMyData();
    expect(exported).to.not.be.empty;

    // 5. Object to processing (Article 21)
    await contract.connect(user).objectToProcessing("I object");

    // 6. Erase data (Article 17)
    await contract.connect(user).eraseMyData();

    // 7. Verify erasure
    await expect(contract.connect(user).getMyData()).to.be.revertedWith("Data has been erased");
  });
});
```

---

## 5. Code Review Checklist

### Security & Privacy Review

```markdown
## Smart Contract Privacy Review Checklist

### Data Storage

- [ ] No unencrypted PII in contract storage
- [ ] Minimal on-chain personal data
- [ ] Off-chain storage references only (hashes, pointers)
- [ ] Storage slots documented with privacy impact

### Events

- [ ] No PII in event parameters
- [ ] Events use identifiers/hashes only
- [ ] Event indexing strategy documented
- [ ] Block explorer exposure considered

### Access Controls

- [ ] Sensitive functions restricted
- [ ] Role-based access control implemented
- [ ] Data subject can access own data
- [ ] Audit logs for sensitive operations

### GDPR Rights

- [ ] Access interface implemented (Article 15)
- [ ] Rectification supported (Article 16)
- [ ] Erasure mechanism present (Article 17)
- [ ] Portability export function (Article 20)
- [ ] Objection mechanism (Article 21)

### Emergency Controls

- [ ] Pause mechanism for privacy incidents
- [ ] Upgrade path for privacy bugs
- [ ] Emergency contact designated
- [ ] Incident response procedures documented

### Testing

- [ ] Privacy unit tests written
- [ ] Integration tests cover GDPR rights
- [ ] Event emission tested (no PII)
- [ ] Erasure tested (data inaccessible)
- [ ] Gas costs analyzed (on-chain storage expensive)

### Documentation

- [ ] DPIA completed
- [ ] Privacy notice updated
- [ ] ROPA entry created
- [ ] Architecture documented
- [ ] User guides written
```

---

## 6. Deployment Guidelines

### Pre-Deployment

1. **Legal Review**: Privacy counsel approval
2. **Technical Audit**: Third-party smart contract audit
3. **Privacy Audit**: Privacy-specific review (separate from security)
4. **Testnet Validation**: Deploy to testnet, validate all privacy features
5. **DPO Approval**: Data Protection Officer sign-off

### Deployment

1. **Multi-Sig Deployment**: Use multi-sig for mainnet deployment
2. **Verify Contracts**: Verify source code on block explorers
3. **Monitor Events**: Set up monitoring for privacy-relevant events
4. **Document Addresses**: Record all deployed contract addresses
5. **Update Documentation**: Update privacy notice, ROPA, documentation

### Post-Deployment

1. **Ongoing Monitoring**: Monitor for privacy incidents
2. **Regular Audits**: Annual privacy audits
3. **Version Control**: Track contract versions and upgrades
4. **Incident Response**: Maintain privacy incident response readiness
5. **User Support**: DPO available for data subject rights requests

---

**Document Control**:

- Version: 1.0
- Date: January 2026
- Author: Halogate Smart Contract Team
- Review: Annual
- Contact: contracts@halogate.io
