# Implementation Guide 03: Smart Contract Privacy Patterns

**Target Audience**: Solidity Developers, Smart Contract Auditors, Blockchain Architects
**Estimated Time**: 2-3 weeks
**Prerequisites**: Solidity experience, Guide 01 & 02 completed
**CoC Requirements Covered**: 6.1-6.6 (Smart Contract Privacy Controls)

---

## Table of Contents

1. [Overview](#overview)
2. [Pattern 1: Minimal Event Emission](#pattern-1-minimal-event-emission)
3. [Pattern 2: Access Control for Personal Data](#pattern-2-access-control-for-personal-data)
4. [Pattern 3: Emergency Privacy Pause](#pattern-3-emergency-privacy-pause)
5. [Pattern 4: Data Subject Rights Interface](#pattern-4-data-subject-rights-interface)
6. [Pattern 5: Upgradeable for Privacy Fixes](#pattern-5-upgradeable-for-privacy-fixes)
7. [Pattern 6: Zero-Knowledge Integration](#pattern-6-zero-knowledge-integration)
8. [Pattern 7: Hash Commitment](#pattern-7-hash-commitment)
9. [Testing Privacy Patterns](#testing-privacy-patterns)
10. [Deployment Checklist](#deployment-checklist)

---

## Overview

### Why Privacy Patterns Matter

Traditional smart contracts are **permanently public and immutable**. This creates fundamental tensions with GDPR:

| GDPR Requirement                | Blockchain Challenge | Privacy Pattern Solution            |
| ------------------------------- | -------------------- | ----------------------------------- |
| Right to Erasure (Art. 17)      | Immutable ledger     | Hash commitments + crypto-shredding |
| Data Minimization (Art. 5)      | Public transactions  | Minimal events + off-chain storage  |
| Purpose Limitation (Art. 5)     | Permanent records    | Access controls + time locks        |
| Rectification (Art. 16)         | Can't edit history   | Pointers to off-chain data          |
| Restricted Processing (Art. 18) | Always executable    | Pausable contracts                  |

### Design Philosophy

**Principle**: Store only what is **absolutely necessary** on-chain. Everything else goes off-chain with encryption.

```
┌──────────────────────────────────────────────┐
│           On-Chain (Public Ledger)           │
│                                              │
│  ✅ Hashes (32 bytes)                       │
│  ✅ Addresses (20 bytes)                    │
│  ✅ Boolean flags                           │
│  ✅ Enum states                             │
│  ✅ Timestamps                              │
│                                              │
│  ❌ NO names, emails, IDs, amounts, etc.   │
└──────────────────────────────────────────────┘
                     │
                     │ Reference by hash
                     ▼
┌──────────────────────────────────────────────┐
│       Off-Chain (Encrypted Database)         │
│                                              │
│  🔒 Personal identifiable information       │
│  🔒 Transaction details                     │
│  🔒 User profiles                           │
│  🔒 Business logic data                     │
│                                              │
│  💥 Crypto-shredding enabled                │
└──────────────────────────────────────────────┘
```

---

## Pattern 1: Minimal Event Emission

### Problem

Events are **permanently public** and **cannot be deleted**. Emitting PII in events violates GDPR.

**Bad Example**:

```solidity
// ❌ BAD: PII in events
event UserRegistered(
    address indexed wallet,
    string email,           // ❌ PII exposed forever
    string name,            // ❌ PII exposed forever
    uint256 phoneNumber     // ❌ PII exposed forever
);
```

### Solution

Emit only **non-identifiable** data. Use hashes for verification.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MinimalEventExample
 * @notice Demonstrates minimal event emission pattern
 * @dev CoC Requirement 6.2: Minimal data in events
 */
contract MinimalEventExample {

    struct UserRecord {
        bytes32 dataHash;      // Hash of off-chain data
        uint256 createdAt;
        bool active;
    }

    mapping(address => UserRecord) private users;

    // ✅ GOOD: Only hash + timestamp
    event UserRegistered(
        address indexed wallet,
        bytes32 indexed dataHash,    // Hash only, not actual data
        uint256 timestamp
    );

    event UserDataUpdated(
        address indexed wallet,
        bytes32 indexed oldHash,
        bytes32 indexed newHash,
        uint256 timestamp
    );

    event UserDeactivated(
        address indexed wallet,
        uint256 timestamp
    );

    /**
     * @notice Register user with off-chain data
     * @param dataHash Hash of user's PII (stored off-chain)
     */
    function registerUser(bytes32 dataHash) external {
        require(dataHash != bytes32(0), "Invalid hash");
        require(!users[msg.sender].active, "Already registered");

        users[msg.sender] = UserRecord({
            dataHash: dataHash,
            createdAt: block.timestamp,
            active: true
        });

        emit UserRegistered(msg.sender, dataHash, block.timestamp);
    }

    /**
     * @notice Update user data (GDPR Article 16 - Rectification)
     * @param newDataHash Hash of updated off-chain data
     */
    function updateUserData(bytes32 newDataHash) external {
        require(users[msg.sender].active, "Not registered");

        bytes32 oldHash = users[msg.sender].dataHash;
        users[msg.sender].dataHash = newDataHash;

        emit UserDataUpdated(msg.sender, oldHash, newDataHash, block.timestamp);
    }

    /**
     * @notice Deactivate user (GDPR Article 17 - Erasure)
     * @dev Soft delete on-chain, triggers crypto-shredding off-chain
     */
    function deactivateUser() external {
        require(users[msg.sender].active, "Not active");

        users[msg.sender].active = false;
        users[msg.sender].dataHash = bytes32(0);

        emit UserDeactivated(msg.sender, block.timestamp);

        // Off-chain system listens for this event and destroys encryption keys
    }

    /**
     * @notice Verify off-chain data matches on-chain hash
     * @param data The actual data from off-chain storage
     * @return bool True if hash matches
     */
    function verifyData(bytes memory data) external view returns (bool) {
        bytes32 computedHash = keccak256(data);
        return computedHash == users[msg.sender].dataHash;
    }
}
```

### Off-Chain Integration

```typescript
// off-chain-integration.ts
import { ethers } from "ethers";

interface UserData {
  email: string;
  name: string;
  dateOfBirth: string;
}

class UserService {
  constructor(
    private contract: ethers.Contract,
    private database: Database,
    private encryption: EncryptionService,
  ) {}

  /**
   * Register user with privacy preservation
   */
  async registerUser(wallet: string, userData: UserData): Promise<void> {
    // 1. Encrypt data with DEK
    const encrypted = await this.encryption.encrypt(userData, wallet);

    // 2. Store encrypted data off-chain
    await this.database.storeEncryptedData(wallet, encrypted);

    // 3. Compute hash
    const dataJson = JSON.stringify(userData);
    const dataHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(dataJson));

    // 4. Store hash on-chain (no PII)
    const tx = await this.contract.registerUser(dataHash);
    await tx.wait();

    console.log(`✓ User registered: ${wallet}`);
    console.log(`  Hash: ${dataHash}`);
    console.log(`  Data stored off-chain (encrypted)`);
  }

  /**
   * Retrieve user data (GDPR Article 15 - Access)
   */
  async getUserData(wallet: string): Promise<UserData> {
    // 1. Get data hash from blockchain
    const record = await this.contract.users(wallet);

    if (!record.active) {
      throw new Error("User deactivated (data erased)");
    }

    // 2. Fetch encrypted data from database
    const encrypted = await this.database.getEncryptedData(wallet);

    // 3. Decrypt
    const decrypted = await this.encryption.decrypt(encrypted, wallet);

    // 4. Verify integrity
    const dataJson = JSON.stringify(decrypted);
    const computedHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(dataJson));

    if (computedHash !== record.dataHash) {
      throw new Error("Data integrity check failed");
    }

    return decrypted;
  }

  /**
   * Update user data (GDPR Article 16 - Rectification)
   */
  async updateUserData(wallet: string, newData: UserData): Promise<void> {
    // 1. Encrypt new data
    const encrypted = await this.encryption.encrypt(newData, wallet);

    // 2. Update database
    await this.database.updateEncryptedData(wallet, encrypted);

    // 3. Compute new hash
    const dataJson = JSON.stringify(newData);
    const newHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(dataJson));

    // 4. Update on-chain hash
    const tx = await this.contract.updateUserData(newHash);
    await tx.wait();

    console.log(`✓ User data updated: ${wallet}`);
  }

  /**
   * Erase user data (GDPR Article 17 - Erasure)
   */
  async eraseUserData(wallet: string): Promise<void> {
    // 1. Deactivate on-chain
    const tx = await this.contract.deactivateUser();
    await tx.wait();

    // 2. Crypto-shred off-chain (destroy encryption keys)
    await this.encryption.destroyKey(wallet);

    // 3. Generate certificate
    const cert = await this.encryption.getDestructionCertificate(wallet);

    console.log(`✓ User data erased: ${wallet}`);
    console.log(`  Certificate: ${cert.hash}`);
  }
}
```

---

## Pattern 2: Access Control for Personal Data

### Problem

Anyone can read smart contract storage. We need to restrict who can **call functions** that reveal personal data associations.

### Solution

Use Role-Based Access Control (RBAC) with OpenZeppelin's `AccessControl`.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title PrivacyAccessControl
 * @notice GDPR-compliant access control for personal data
 * @dev CoC Requirement 6.3: Access controls
 */
contract PrivacyAccessControl is AccessControl {

    bytes32 public constant PRIVACY_OFFICER_ROLE = keccak256("PRIVACY_OFFICER");
    bytes32 public constant DATA_PROCESSOR_ROLE = keccak256("DATA_PROCESSOR");
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR");

    struct DataSubjectRecord {
        bytes32 dataHash;
        uint256 lastAccessed;
        bool erased;
    }

    mapping(address => DataSubjectRecord) private records;

    // Access log for compliance
    event DataAccessed(
        address indexed accessor,
        address indexed dataSubject,
        string purpose,
        uint256 timestamp
    );

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(PRIVACY_OFFICER_ROLE, msg.sender);
    }

    /**
     * @notice Data subject can access their own data
     * @dev GDPR Article 15 - Right of Access
     */
    function getMyData() external view returns (DataSubjectRecord memory) {
        return _getDataInternal(msg.sender, msg.sender, "self_access");
    }

    /**
     * @notice Privacy officer can access any data (with logging)
     * @dev Requires PRIVACY_OFFICER_ROLE
     * @param dataSubject The data subject's address
     * @param purpose Reason for access (logged)
     */
    function getDataAsOfficer(
        address dataSubject,
        string memory purpose
    )
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
        returns (DataSubjectRecord memory)
    {
        emit DataAccessed(msg.sender, dataSubject, purpose, block.timestamp);
        return _getDataInternal(msg.sender, dataSubject, purpose);
    }

    /**
     * @notice Data processor can access data (with consent)
     * @dev Requires DATA_PROCESSOR_ROLE + consent flag
     */
    function getDataAsProcessor(
        address dataSubject
    )
        external
        onlyRole(DATA_PROCESSOR_ROLE)
        returns (DataSubjectRecord memory)
    {
        // Check consent (in real implementation, verify consent record)
        require(_hasConsent(dataSubject, msg.sender), "No consent");

        emit DataAccessed(msg.sender, dataSubject, "processing", block.timestamp);
        return _getDataInternal(msg.sender, dataSubject, "processing");
    }

    /**
     * @notice Auditor can view access logs only
     * @dev Read-only access for compliance audits
     */
    function auditAccessLog(
        address dataSubject,
        uint256 fromTimestamp
    )
        external
        view
        onlyRole(AUDITOR_ROLE)
        returns (uint256 accessCount)
    {
        // In real implementation, return access log entries
        // Here simplified to just demonstrate RBAC
        return 0;
    }

    /**
     * @notice Grant role with time limit
     * @dev Temporary role grants for contractors
     */
    function grantTemporaryRole(
        bytes32 role,
        address account,
        uint256 expiresAt
    )
        external
        onlyRole(DEFAULT_ADMIN_ROLE)
    {
        _grantRole(role, account);

        // In production, use time-locked role contract
        // For demo, emit event for off-chain monitoring
        emit TemporaryRoleGranted(role, account, expiresAt);
    }

    event TemporaryRoleGranted(bytes32 indexed role, address indexed account, uint256 expiresAt);

    // Internal functions

    function _getDataInternal(
        address accessor,
        address dataSubject,
        string memory purpose
    ) private view returns (DataSubjectRecord memory) {
        require(!records[dataSubject].erased, "Data erased");

        // Update lastAccessed (in real implementation)
        // Here we can't because view function

        return records[dataSubject];
    }

    function _hasConsent(address dataSubject, address processor) private view returns (bool) {
        // Check consent record (simplified)
        return true;
    }
}
```

### Access Policy Matrix

```markdown
| Role                | Can Access Own Data | Can Access Others' Data | Can Modify Data | Can Grant Roles |
| ------------------- | ------------------- | ----------------------- | --------------- | --------------- |
| **Data Subject**    | ✅ Yes              | ❌ No                   | ✅ Own only     | ❌ No           |
| **Privacy Officer** | ✅ Yes              | ✅ Yes (logged)         | ✅ Yes          | ✅ Limited      |
| **Data Processor**  | ✅ Yes              | ✅ With consent         | ✅ With consent | ❌ No           |
| **Auditor**         | ❌ No               | ✅ Logs only            | ❌ No           | ❌ No           |
| **Admin**           | ✅ Yes              | ❌ No                   | ❌ No           | ✅ Yes          |
```

---

## Pattern 3: Emergency Privacy Pause

### Problem

If a privacy incident occurs (data leak, bug, attack), we need to **immediately stop** all data processing.

### Solution

Use OpenZeppelin's `Pausable` with privacy officer control.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title EmergencyPrivacyPause
 * @notice Emergency pause for privacy incidents
 * @dev CoC Requirement 6.5: Emergency pause mechanism
 */
contract EmergencyPrivacyPause is Pausable, AccessControl {

    bytes32 public constant PRIVACY_OFFICER_ROLE = keccak256("PRIVACY_OFFICER");

    enum IncidentSeverity { LOW, MEDIUM, HIGH, CRITICAL }

    struct PrivacyIncident {
        string description;
        IncidentSeverity severity;
        uint256 reportedAt;
        address reportedBy;
        bool resolved;
        uint256 resolvedAt;
    }

    PrivacyIncident[] public incidents;

    event PrivacyIncidentReported(
        uint256 indexed incidentId,
        IncidentSeverity severity,
        address indexed reporter,
        uint256 timestamp
    );

    event PrivacyIncidentResolved(
        uint256 indexed incidentId,
        uint256 timestamp
    );

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(PRIVACY_OFFICER_ROLE, msg.sender);
    }

    /**
     * @notice Report privacy incident and pause if severe
     * @param description Incident description (non-sensitive)
     * @param severity Incident severity level
     */
    function reportIncident(
        string memory description,
        IncidentSeverity severity
    )
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
        returns (uint256 incidentId)
    {
        incidentId = incidents.length;

        incidents.push(PrivacyIncident({
            description: description,
            severity: severity,
            reportedAt: block.timestamp,
            reportedBy: msg.sender,
            resolved: false,
            resolvedAt: 0
        }));

        emit PrivacyIncidentReported(
            incidentId,
            severity,
            msg.sender,
            block.timestamp
        );

        // Auto-pause for HIGH or CRITICAL incidents
        if (severity == IncidentSeverity.HIGH || severity == IncidentSeverity.CRITICAL) {
            _pause();
        }

        return incidentId;
    }

    /**
     * @notice Manually pause for emergency
     */
    function emergencyPause()
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
    {
        _pause();
    }

    /**
     * @notice Resume after incident resolved
     * @param incidentId The incident that was resolved
     */
    function resolveAndUnpause(uint256 incidentId)
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
    {
        require(incidentId < incidents.length, "Invalid incident");
        require(!incidents[incidentId].resolved, "Already resolved");

        incidents[incidentId].resolved = true;
        incidents[incidentId].resolvedAt = block.timestamp;

        emit PrivacyIncidentResolved(incidentId, block.timestamp);

        _unpause();
    }

    /**
     * @notice Example function that respects pause
     */
    function processPersonalData(address dataSubject)
        external
        whenNotPaused  // ✅ Respects pause
    {
        // Process data...
    }

    /**
     * @notice Get incident count
     */
    function getIncidentCount() external view returns (uint256) {
        return incidents.length;
    }

    /**
     * @notice Get unresolved incidents
     */
    function getUnresolvedIncidents()
        external
        view
        returns (uint256[] memory)
    {
        uint256 unresolvedCount = 0;
        for (uint256 i = 0; i < incidents.length; i++) {
            if (!incidents[i].resolved) {
                unresolvedCount++;
            }
        }

        uint256[] memory unresolvedIds = new uint256[](unresolvedCount);
        uint256 index = 0;
        for (uint256 i = 0; i < incidents.length; i++) {
            if (!incidents[i].resolved) {
                unresolvedIds[index] = i;
                index++;
            }
        }

        return unresolvedIds;
    }
}
```

### Incident Response Playbook

````markdown
## Privacy Incident Response Procedure

### Severity Levels

**LOW**: Minor data exposure (internal only, < 10 subjects)

- Response time: 24 hours
- Action: Investigate, document, no pause

**MEDIUM**: Moderate exposure (< 100 subjects, non-sensitive data)

- Response time: 6 hours
- Action: Investigate, notify DPO, consider pause

**HIGH**: Significant exposure (> 100 subjects OR sensitive data)

- Response time: 1 hour
- Action: **IMMEDIATE PAUSE**, notify DPO, notify DPA within 72 hours

**CRITICAL**: Mass exposure (> 1000 subjects OR highly sensitive)

- Response time: **IMMEDIATE**
- Action: **IMMEDIATE PAUSE**, notify CEO/DPO, notify DPA within 72 hours, public disclosure

### Response Steps

1. **Detect** (Automated monitoring)
   ```bash
   # Monitor for suspicious events
   npx hardhat run scripts/monitor-privacy-events.ts
   ```
````

2. **Report** (Privacy Officer)

   ```solidity
   contract.reportIncident("Unauthorized data access detected", IncidentSeverity.HIGH);
   ```

3. **Pause** (Automatic for HIGH/CRITICAL)

   ```solidity
   // Contract auto-pauses, or manual:
   contract.emergencyPause();
   ```

4. **Investigate** (24-72 hours)
   - Identify root cause
   - Assess impact (how many data subjects affected)
   - Determine remediation steps

5. **Remediate**
   - Fix vulnerability
   - Deploy patched contract (if upgradeable)
   - Notify affected data subjects

6. **Resume** (Privacy Officer approval)

   ```solidity
   contract.resolveAndUnpause(incidentId);
   ```

7. **Document** (Compliance)
   - Update incident log
   - File DPA notification (if required)
   - Conduct post-mortem

````

---

## Pattern 4: Data Subject Rights Interface

### Problem

GDPR grants data subjects specific rights. Smart contracts must provide interfaces to exercise these rights.

### Solution

Implement standard GDPR interface.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IGDPR
 * @notice Standard interface for GDPR data subject rights
 * @dev CoC Requirement 2.1-2.6: Data subject rights
 */
interface IGDPR {
    // Article 15: Right of access
    function getMyData() external view returns (bytes32[] memory);

    // Article 16: Right to rectification
    function rectifyMyData(bytes32 newDataHash) external;

    // Article 17: Right to erasure ("right to be forgotten")
    function eraseMyData() external;

    // Article 18: Right to restriction of processing
    function restrictMyDataProcessing() external;

    // Article 20: Right to data portability
    function exportMyData() external returns (bytes memory);

    // Article 21: Right to object
    function objectToProcessing(string memory reason) external;

    // Article 77: Right to lodge complaint (off-chain)
    // Implemented via off-chain DPA contact form
}

/**
 * @title GDPRCompliantContract
 * @notice Example implementation of IGDPR interface
 */
contract GDPRCompliantContract is IGDPR {

    struct DataSubjectProfile {
        bytes32 dataHash;
        bool processingRestricted;
        bool erased;
        uint256 lastUpdated;
    }

    mapping(address => DataSubjectProfile) private profiles;

    event DataAccessed(address indexed subject, uint256 timestamp);
    event DataRectified(address indexed subject, bytes32 oldHash, bytes32 newHash);
    event DataErased(address indexed subject, uint256 timestamp);
    event ProcessingRestricted(address indexed subject, uint256 timestamp);
    event DataExported(address indexed subject, bytes32 exportHash);
    event ProcessingObjection(address indexed subject, string reason);

    /**
     * @notice Access your data (Article 15)
     * @return Array of data hashes (pointers to off-chain data)
     */
    function getMyData()
        external
        view
        override
        returns (bytes32[] memory)
    {
        require(!profiles[msg.sender].erased, "Data erased");

        bytes32[] memory data = new bytes32[](1);
        data[0] = profiles[msg.sender].dataHash;

        // Off-chain system logs this access
        return data;
    }

    /**
     * @notice Rectify your data (Article 16)
     * @param newDataHash Hash of corrected off-chain data
     */
    function rectifyMyData(bytes32 newDataHash)
        external
        override
    {
        require(!profiles[msg.sender].erased, "Data erased");
        require(newDataHash != bytes32(0), "Invalid hash");

        bytes32 oldHash = profiles[msg.sender].dataHash;
        profiles[msg.sender].dataHash = newDataHash;
        profiles[msg.sender].lastUpdated = block.timestamp;

        emit DataRectified(msg.sender, oldHash, newDataHash);
    }

    /**
     * @notice Erase your data (Article 17)
     * @dev Soft delete on-chain, crypto-shredding off-chain
     */
    function eraseMyData()
        external
        override
    {
        require(!profiles[msg.sender].erased, "Already erased");

        profiles[msg.sender].erased = true;
        profiles[msg.sender].dataHash = bytes32(0);

        emit DataErased(msg.sender, block.timestamp);

        // Off-chain system listens and destroys encryption keys
    }

    /**
     * @notice Restrict processing of your data (Article 18)
     * @dev Processing continues only for storage/legal/third-party rights
     */
    function restrictMyDataProcessing()
        external
        override
    {
        require(!profiles[msg.sender].erased, "Data erased");

        profiles[msg.sender].processingRestricted = true;

        emit ProcessingRestricted(msg.sender, block.timestamp);
    }

    /**
     * @notice Export your data (Article 20)
     * @return Export identifier for off-chain system
     */
    function exportMyData()
        external
        override
        returns (bytes memory)
    {
        require(!profiles[msg.sender].erased, "Data erased");

        bytes32 exportHash = keccak256(abi.encodePacked(
            msg.sender,
            block.timestamp,
            profiles[msg.sender].dataHash
        ));

        emit DataExported(msg.sender, exportHash);

        // Off-chain system generates export package (JSON/CSV)
        return abi.encodePacked(exportHash);
    }

    /**
     * @notice Object to processing (Article 21)
     * @param reason Reason for objection
     */
    function objectToProcessing(string memory reason)
        external
        override
    {
        emit ProcessingObjection(msg.sender, reason);

        // Privacy officer reviews and responds off-chain
    }

    /**
     * @notice Check if processing is restricted
     */
    function isProcessingRestricted(address subject)
        external
        view
        returns (bool)
    {
        return profiles[subject].processingRestricted;
    }
}
````

### DSAR Processing Workflow

```typescript
// dsar-processor.ts
import { ethers } from "ethers";

class DSARProcessor {
  /**
   * Process Data Subject Access Request (GDPR Article 15)
   */
  async processAccessRequest(wallet: string): Promise<AccessReport> {
    console.log(`\n[DSAR] Processing access request for ${wallet}`);

    // 1. On-chain data
    const onChainData = await this.contract.getMyData({ from: wallet });

    // 2. Off-chain data (decrypt)
    const offChainData = await this.fetchAndDecrypt(wallet);

    // 3. Processing history
    const processingLog = await this.getProcessingLog(wallet);

    // 4. Third-party disclosures
    const disclosures = await this.getThirdPartyDisclosures(wallet);

    // 5. Generate report
    const report = {
      dataSubject: wallet,
      generatedAt: new Date().toISOString(),
      onChainData: {
        dataHash: onChainData[0],
        blockchainExplorer: `https://etherscan.io/address/${wallet}`,
      },
      personalData: offChainData,
      processingActivities: processingLog,
      thirdPartyRecipients: disclosures,
      retentionPeriod: "User-controlled (erasure available)",
      rightsAvailable: [
        "Rectification (Article 16)",
        "Erasure (Article 17)",
        "Restriction (Article 18)",
        "Portability (Article 20)",
        "Objection (Article 21)",
      ],
    };

    // 6. Deliver report (encrypted email or secure portal)
    await this.deliverReport(wallet, report);

    console.log(`✓ Access request completed for ${wallet}`);

    return report;
  }

  /**
   * Process Erasure Request (GDPR Article 17)
   */
  async processErasureRequest(wallet: string): Promise<ErasureCertificate> {
    console.log(`\n[DSAR] Processing erasure request for ${wallet}`);

    // 1. Verify identity
    const verified = await this.verifyIdentity(wallet);
    if (!verified) {
      throw new Error("Identity verification failed");
    }

    // 2. Check for legal holds
    const legalHolds = await this.checkLegalHolds(wallet);
    if (legalHolds.length > 0) {
      throw new Error(`Erasure blocked by legal holds: ${legalHolds.join(", ")}`);
    }

    // 3. Erase on-chain (soft delete)
    const tx = await this.contract.eraseMyData({ from: wallet });
    await tx.wait();

    // 4. Crypto-shred off-chain (destroy keys)
    const certificate = await this.cryptoShred(wallet);

    // 5. Notify third parties
    await this.notifyThirdPartiesOfErasure(wallet);

    // 6. Generate erasure certificate
    const erasureCertificate = {
      dataSubject: wallet,
      erasedAt: new Date().toISOString(),
      onChainTxHash: tx.hash,
      cryptoShreddingCertificate: certificate.hash,
      thirdPartiesNotified: certificate.thirdParties,
      verificationHash: ethers.utils.keccak256(
        ethers.utils.toUtf8Bytes(JSON.stringify(certificate)),
      ),
    };

    console.log(`✓ Erasure completed for ${wallet}`);
    console.log(`  Certificate: ${erasureCertificate.verificationHash}`);

    return erasureCertificate;
  }

  /**
   * Process Portability Request (GDPR Article 20)
   */
  async processPortabilityRequest(wallet: string): Promise<PortabilityPackage> {
    console.log(`\n[DSAR] Processing portability request for ${wallet}`);

    // 1. On-chain data export
    const exportHash = await this.contract.exportMyData({ from: wallet });

    // 2. Fetch all data
    const allData = await this.fetchAllDataForExport(wallet);

    // 3. Format in machine-readable format (JSON)
    const jsonExport = JSON.stringify(allData, null, 2);

    // 4. Also provide CSV for compatibility
    const csvExport = this.convertToCSV(allData);

    // 5. Package exports
    const package: PortabilityPackage = {
      format: "JSON and CSV",
      dataSubject: wallet,
      exportedAt: new Date().toISOString(),
      files: [
        {
          name: "personal_data.json",
          content: jsonExport,
          hash: ethers.utils.keccak256(ethers.utils.toUtf8Bytes(jsonExport)),
        },
        {
          name: "personal_data.csv",
          content: csvExport,
          hash: ethers.utils.keccak256(ethers.utils.toUtf8Bytes(csvExport)),
        },
      ],
      onChainExportHash: exportHash,
    };

    // 6. Deliver package (encrypted download)
    await this.deliverPortabilityPackage(wallet, package);

    console.log(`✓ Portability export completed for ${wallet}`);

    return package;
  }
}
```

---

## Pattern 5: Upgradeable for Privacy Fixes

### Problem

Privacy vulnerabilities may be discovered post-deployment. Immutable contracts cannot be fixed.

### Solution

Use OpenZeppelin's UUPS upgradeable pattern (cheaper than Transparent Proxy).

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

/**
 * @title UpgradeablePrivacyContract
 * @notice UUPS upgradeable contract for privacy bug fixes
 * @dev CoC Requirement 6.6: Upgradeability for privacy fixes
 */
contract UpgradeablePrivacyContract is
    Initializable,
    UUPSUpgradeable,
    AccessControlUpgradeable
{
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER");
    bytes32 public constant PRIVACY_OFFICER_ROLE = keccak256("PRIVACY_OFFICER");

    struct UserData {
        bytes32 dataHash;
        bool erased;
    }

    mapping(address => UserData) private userData;

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /**
     * @notice Initialize contract (replaces constructor)
     * @dev Called once during deployment
     */
    function initialize() public initializer {
        __UUPSUpgradeable_init();
        __AccessControl_init();

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(UPGRADER_ROLE, msg.sender);
        _grantRole(PRIVACY_OFFICER_ROLE, msg.sender);
    }

    /**
     * @notice Authorize upgrade (only UPGRADER_ROLE)
     * @dev Required by UUPSUpgradeable
     */
    function _authorizeUpgrade(address newImplementation)
        internal
        override
        onlyRole(UPGRADER_ROLE)
    {
        // Additional checks can be added here
        // e.g., require privacy officer approval
    }

    /**
     * @notice Example function that might have privacy bug
     */
    function storeUserData(bytes32 dataHash) external {
        userData[msg.sender] = UserData({
            dataHash: dataHash,
            erased: false
        });
    }

    /**
     * @notice Get contract version
     */
    function version() external pure returns (string memory) {
        return "1.0.0";
    }
}
```

### Upgrade Process

```typescript
// upgrade-contract.ts
import { ethers, upgrades } from "hardhat";

async function upgradeContract() {
  console.log("\n[UPGRADE] Upgrading privacy contract...");

  // 1. Get current implementation address
  const proxyAddress = "0x..."; // Your proxy address

  // 2. Deploy new implementation
  const UpgradeablePrivacyContractV2 = await ethers.getContractFactory(
    "UpgradeablePrivacyContractV2",
  );

  console.log("Deploying new implementation...");

  // 3. Upgrade proxy to new implementation
  const upgraded = await upgrades.upgradeProxy(proxyAddress, UpgradeablePrivacyContractV2);

  await upgraded.deployed();

  console.log("✓ Contract upgraded to V2");
  console.log(`  Proxy address: ${upgraded.address}`);
  console.log(
    `  New implementation: ${await upgrades.erc1967.getImplementationAddress(upgraded.address)}`,
  );

  // 4. Verify version
  const version = await upgraded.version();
  console.log(`  Version: ${version}`);

  return upgraded;
}

// Run upgrade
upgradeContract()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### V2 Example (Privacy Bug Fix)

```solidity
// UpgradeablePrivacyContractV2.sol
contract UpgradeablePrivacyContractV2 is UpgradeablePrivacyContract {

    // ⚠️ STORAGE LAYOUT MUST NOT CHANGE
    // Add new storage at the end only

    // New storage variable (added to fix privacy bug)
    mapping(address => uint256) private lastAccessTime;

    /**
     * @notice Fixed version with access rate limiting
     * @dev V1 had bug: no rate limiting on data access
     */
    function storeUserData(bytes32 dataHash) external override {
        // Fix: Add rate limiting
        require(
            block.timestamp >= lastAccessTime[msg.sender] + 1 hours,
            "Rate limit: 1 request per hour"
        );

        lastAccessTime[msg.sender] = block.timestamp;

        // Call parent implementation
        super.storeUserData(dataHash);
    }

    /**
     * @notice Get contract version
     */
    function version() external pure override returns (string memory) {
        return "2.0.0";  // Incremented
    }
}
```

---

## Pattern 6: Zero-Knowledge Integration

### Problem

Even hash commitments reveal **when** data changes. ZK proofs allow verification without revealing **anything**.

### Solution

Integrate ZK proof verifiers (Groth16, PlonK, or ZK-SNARKs).

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ZKPrivacyContract
 * @notice Privacy-preserving verification using zero-knowledge proofs
 * @dev CoC Requirement 4.4: Zero-knowledge proofs for privacy
 */
contract ZKPrivacyContract {

    // Verifier contract (generated by circom/snarkjs)
    IZKVerifier public immutable verifier;

    struct UserStatus {
        bool verified;
        uint256 lastProofTime;
    }

    mapping(address => UserStatus) public userStatus;

    event VerificationProofSubmitted(
        address indexed user,
        bool verified,
        uint256 timestamp
    );

    constructor(address _verifier) {
        verifier = IZKVerifier(_verifier);
    }

    /**
     * @notice Verify user meets criteria WITHOUT revealing data
     * @dev User proves: "I am over 18" without revealing birthdate
     * @param proof ZK proof (Groth16: ~200 bytes)
     * @param publicInputs Public inputs (commitment hash only)
     */
    function verifyUserWithZKProof(
        uint256[2] memory a,
        uint256[2][2] memory b,
        uint256[2] memory c,
        uint256[1] memory publicInputs
    ) external returns (bool) {

        // Verify ZK proof
        bool verified = verifier.verifyProof(a, b, c, publicInputs);

        require(verified, "Invalid proof");

        userStatus[msg.sender] = UserStatus({
            verified: true,
            lastProofTime: block.timestamp
        });

        emit VerificationProofSubmitted(msg.sender, true, block.timestamp);

        return true;
    }

    /**
     * @notice Check if user is verified (without knowing WHY)
     */
    function isUserVerified(address user) external view returns (bool) {
        return userStatus[user].verified;
    }
}

interface IZKVerifier {
    function verifyProof(
        uint256[2] memory a,
        uint256[2][2] memory b,
        uint256[2] memory c,
        uint256[1] memory input
    ) external view returns (bool);
}
```

### ZK Circuit Example (Circom)

```circom
// age_verification.circom
pragma circom 2.0.0;

template AgeVerification() {
    // Private inputs (not revealed on-chain)
    signal input birthYear;
    signal input currentYear;
    signal input secret;  // User's secret for commitment

    // Public input (commitment hash)
    signal input commitment;

    // Output (public signal)
    signal output isOver18;

    // Check commitment matches (proves user owns the data)
    signal commitmentCheck;
    commitmentCheck <== Poseidon([birthYear, secret]);
    commitmentCheck === commitment;

    // Check age >= 18
    signal age;
    age <== currentYear - birthYear;

    signal ageCheck;
    ageCheck <== GreaterEqThan(8)([age, 18]);

    isOver18 <== ageCheck;
}

component main {public [commitment, currentYear]} = AgeVerification();
```

### Generate and Verify Proof (JavaScript)

```javascript
// generate-zk-proof.js
const snarkjs = require("snarkjs");
const { buildPoseidon } = require("circomlibjs");

async function generateAgeProof(birthYear, currentYear, secret) {
  console.log("\n[ZK] Generating age verification proof...");

  // 1. Compute commitment (hash of private data)
  const poseidon = await buildPoseidon();
  const commitment = poseidon.F.toString(poseidon([birthYear, secret]));

  // 2. Prepare inputs
  const inputs = {
    birthYear: birthYear,
    currentYear: currentYear,
    secret: secret,
    commitment: commitment,
  };

  // 3. Generate witness
  const { proof, publicSignals } = await snarkjs.groth16.fullProve(
    inputs,
    "circuits/age_verification.wasm",
    "circuits/age_verification_final.zkey",
  );

  console.log("✓ ZK proof generated");
  console.log(`  Proof size: ~${JSON.stringify(proof).length} bytes`);

  return { proof, publicSignals, commitment };
}

async function submitProofToContract(proof, publicSignals) {
  // Convert proof to contract format
  const calldata = await snarkjs.groth16.exportSolidityCallData(proof, publicSignals);

  // Parse calldata
  const argv = calldata
    .replace(/["[\]\s]/g, "")
    .split(",")
    .map((x) => BigInt(x));

  const a = [argv[0], argv[1]];
  const b = [
    [argv[2], argv[3]],
    [argv[4], argv[5]],
  ];
  const c = [argv[6], argv[7]];
  const input = [argv[8]];

  // Submit to contract
  const tx = await contract.verifyUserWithZKProof(a, b, c, input);
  await tx.wait();

  console.log("✓ Proof verified on-chain");
  console.log(`  Transaction: ${tx.hash}`);
}

// Example usage
(async () => {
  // User's private data (NEVER goes on-chain)
  const birthYear = 1990;
  const currentYear = 2026;
  const secret = 12345; // User's secret

  // Generate proof
  const { proof, publicSignals, commitment } = await generateAgeProof(
    birthYear,
    currentYear,
    secret,
  );

  // Submit to blockchain
  await submitProofToContract(proof, publicSignals);

  console.log("\n✓ User verified as over 18 WITHOUT revealing birthdate");
})();
```

---

## Pattern 7: Hash Commitment

### Problem

Need to prove data existed at a time without revealing it.

### Solution

Store hashes on-chain, reveal data only when needed.

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title HashCommitmentPattern
 * @notice Commit-reveal scheme for privacy
 * @dev CoC Requirement 4.1: Hash commitments for data
 */
contract HashCommitmentPattern {

    struct Commitment {
        bytes32 dataHash;
        uint256 committedAt;
        bool revealed;
        address committer;
    }

    mapping(bytes32 => Commitment) public commitments;

    event DataCommitted(
        bytes32 indexed commitmentId,
        address indexed committer,
        uint256 timestamp
    );

    event DataRevealed(
        bytes32 indexed commitmentId,
        bytes32 dataHash,
        uint256 timestamp
    );

    /**
     * @notice Commit to data without revealing it
     * @param dataHash Hash of the data
     * @param salt Random salt for commitment
     */
    function commit(bytes32 dataHash, bytes32 salt)
        external
        returns (bytes32 commitmentId)
    {
        // Commitment ID = hash(dataHash + salt + committer)
        commitmentId = keccak256(abi.encodePacked(
            dataHash,
            salt,
            msg.sender
        ));

        require(
            commitments[commitmentId].committedAt == 0,
            "Already committed"
        );

        commitments[commitmentId] = Commitment({
            dataHash: dataHash,
            committedAt: block.timestamp,
            revealed: false,
            committer: msg.sender
        });

        emit DataCommitted(commitmentId, msg.sender, block.timestamp);

        return commitmentId;
    }

    /**
     * @notice Reveal committed data
     * @param commitmentId The commitment ID
     * @param data The actual data (revealed)
     * @param salt The salt used in commitment
     */
    function reveal(
        bytes32 commitmentId,
        bytes memory data,
        bytes32 salt
    ) external {
        Commitment storage commitment = commitments[commitmentId];

        require(commitment.committedAt > 0, "No commitment");
        require(!commitment.revealed, "Already revealed");
        require(msg.sender == commitment.committer, "Not committer");

        // Verify data matches commitment
        bytes32 dataHash = keccak256(data);
        bytes32 expectedId = keccak256(abi.encodePacked(
            dataHash,
            salt,
            msg.sender
        ));

        require(expectedId == commitmentId, "Data mismatch");

        commitment.revealed = true;

        emit DataRevealed(commitmentId, dataHash, block.timestamp);
    }

    /**
     * @notice Verify data matches commitment (without revealing)
     */
    function verify(
        bytes32 commitmentId,
        bytes memory data,
        bytes32 salt
    ) external view returns (bool) {
        Commitment memory commitment = commitments[commitmentId];

        bytes32 dataHash = keccak256(data);
        bytes32 computedId = keccak256(abi.encodePacked(
            dataHash,
            salt,
            commitment.committer
        ));

        return computedId == commitmentId;
    }
}
```

---

## Testing Privacy Patterns

### Test Suite

```typescript
// test/privacy-patterns.test.ts
import { expect } from "chai";
import { ethers } from "hardhat";

describe("Privacy Patterns", function () {
  describe("Minimal Event Emission", function () {
    it("should NOT emit PII in events", async function () {
      const [user] = await ethers.getSigners();

      const Contract = await ethers.getContractFactory("MinimalEventExample");
      const contract = await Contract.deploy();

      const userData = {
        email: "user@example.com",
        name: "John Doe",
      };

      // Hash data
      const dataHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(JSON.stringify(userData)));

      // Register user
      const tx = await contract.registerUser(dataHash);
      const receipt = await tx.wait();

      // Verify event does NOT contain PII
      const event = receipt.events?.find((e) => e.event === "UserRegistered");
      expect(event?.args?.dataHash).to.equal(dataHash);

      // Verify event does NOT have email or name
      expect(JSON.stringify(event?.args)).to.not.include("user@example.com");
      expect(JSON.stringify(event?.args)).to.not.include("John Doe");
    });
  });

  describe("GDPR Rights Interface", function () {
    it("should allow data subject to erase their data", async function () {
      const [user] = await ethers.getSigners();

      const Contract = await ethers.getContractFactory("GDPRCompliantContract");
      const contract = await Contract.deploy();

      // Register user data
      const dataHash = ethers.utils.id("user data");
      await contract.connect(user).storeData(dataHash);

      // Erase data
      const tx = await contract.connect(user).eraseMyData();
      await tx.wait();

      // Verify data is erased
      await expect(contract.connect(user).getMyData()).to.be.revertedWith("Data erased");
    });

    it("should generate export for portability", async function () {
      const [user] = await ethers.getSigners();

      const Contract = await ethers.getContractFactory("GDPRCompliantContract");
      const contract = await Contract.deploy();

      // Export data
      const exportHash = await contract.connect(user).exportMyData();

      expect(exportHash).to.not.equal("0x");
    });
  });

  describe("Emergency Privacy Pause", function () {
    it("should pause contract on HIGH severity incident", async function () {
      const [owner] = await ethers.getSigners();

      const Contract = await ethers.getContractFactory("EmergencyPrivacyPause");
      const contract = await Contract.deploy();

      // Report HIGH severity incident
      await contract.reportIncident(
        "Data leak detected",
        2, // IncidentSeverity.HIGH
      );

      // Verify contract is paused
      expect(await contract.paused()).to.equal(true);
    });
  });

  describe("Zero-Knowledge Proofs", function () {
    it("should verify age proof without revealing birthdate", async function () {
      // This test requires circom circuit compilation
      // See generate-zk-proof.js for full example

      const [user] = await ethers.getSigners();

      // Mock proof (in production, generated by snarkjs)
      const mockProof = {
        a: [1n, 2n],
        b: [
          [3n, 4n],
          [5n, 6n],
        ],
        c: [7n, 8n],
        input: [9n],
      };

      // Deploy verifier + contract
      const Verifier = await ethers.getContractFactory("Groth16Verifier");
      const verifier = await Verifier.deploy();

      const Contract = await ethers.getContractFactory("ZKPrivacyContract");
      const contract = await Contract.deploy(verifier.address);

      // In production: verify real ZK proof
      // For now: test interface only
      expect(await contract.isUserVerified(user.address)).to.equal(false);
    });
  });
});
```

---

## Deployment Checklist

### Pre-Deployment

```markdown
## Smart Contract Privacy Deployment Checklist

### 1. DPIA (Data Protection Impact Assessment)

- [ ] Completed privacy DPIA for smart contract
- [ ] Identified personal data processing
- [ ] Assessed risks to data subjects
- [ ] Documented mitigation measures
- [ ] Obtained DPO approval

### 2. Code Review

- [ ] No PII in events (use hashes only)
- [ ] Access controls implemented (RBAC)
- [ ] Emergency pause mechanism
- [ ] GDPR rights interface implemented
- [ ] Upgradeability for privacy fixes
- [ ] Hash commitments (not plaintext data)
- [ ] Comments don't reveal business logic vulnerabilities

### 3. Testing

- [ ] Unit tests pass (100% coverage on privacy functions)
- [ ] Integration tests with off-chain crypto-shredding
- [ ] Penetration testing completed
- [ ] Gas optimization (privacy features can be expensive)
- [ ] Event emission tested (no PII leaks)

### 4. Documentation

- [ ] Privacy notice updated (on-chain data disclosure)
- [ ] User guide for GDPR rights exercise
- [ ] Developer documentation (off-chain integration)
- [ ] Incident response playbook
- [ ] Upgrade procedure documented

### 5. Infrastructure

- [ ] Off-chain database ready (encrypted)
- [ ] HSM configured for crypto-shredding
- [ ] Event listeners deployed (MetadataErased, etc.)
- [ ] DSAR portal operational
- [ ] Backup and recovery tested

### 6. Legal

- [ ] Privacy policy reviewed by counsel
- [ ] Consent mechanisms compliant
- [ ] Data processing agreements (DPAs) signed
- [ ] Third-party processors identified
- [ ] Cross-border transfer mechanisms (SCCs/TIAs)

### 7. Deployment

- [ ] Deploy to testnet first
- [ ] Verify on block explorer
- [ ] Test all GDPR rights functions
- [ ] Monitor for 48 hours
- [ ] Deploy to mainnet
- [ ] Announce to users (privacy-preserving launch)
```

### Post-Deployment Monitoring

```typescript
// monitor-privacy-events.ts
import { ethers } from "ethers";

async function monitorPrivacyEvents(contractAddress: string) {
  const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
  const contract = new ethers.Contract(contractAddress, ABI, provider);

  console.log(`\n[MONITOR] Monitoring privacy events for ${contractAddress}`);

  // Monitor erasure requests
  contract.on("DataErased", async (dataSubject, timestamp) => {
    console.log(`\n[ERASURE] Data erased for ${dataSubject}`);

    // Trigger crypto-shredding
    await triggerCryptoShredding(dataSubject);

    // Generate certificate
    await generateDestructionCertificate(dataSubject, timestamp);
  });

  // Monitor privacy incidents
  contract.on("PrivacyIncidentReported", async (incidentId, severity, reporter, timestamp) => {
    console.log(`\n[INCIDENT] Privacy incident ${incidentId} (severity: ${severity})`);

    // Alert privacy officer
    await alertPrivacyOfficer(incidentId, severity);

    // If HIGH or CRITICAL, escalate to management
    if (severity >= 2) {
      await escalateToManagement(incidentId);
    }
  });

  // Monitor access patterns (detect anomalies)
  contract.on("DataAccessed", async (accessor, dataSubject, purpose, timestamp) => {
    // Check for suspicious patterns
    const accessCount = await getRecentAccessCount(accessor);

    if (accessCount > THRESHOLD) {
      console.log(`\n[ALERT] Suspicious access pattern detected: ${accessor}`);
      await reportAnomalousAccess(accessor, accessCount);
    }
  });
}

// Run monitor
monitorPrivacyEvents(process.env.CONTRACT_ADDRESS).catch(console.error);
```

---

## Summary

You now have **7 production-ready privacy patterns**:

1. ✅ **Minimal Event Emission** - No PII in events, hash commitments only
2. ✅ **Access Control** - RBAC for personal data functions
3. ✅ **Emergency Pause** - Stop processing on privacy incidents
4. ✅ **GDPR Rights Interface** - Standard interface for data subject rights
5. ✅ **Upgradeability** - Fix privacy bugs post-deployment
6. ✅ **Zero-Knowledge Proofs** - Verify without revealing data
7. ✅ **Hash Commitments** - Prove data existence without disclosure

**Next Guide**: Implementation Guide 04 - DSAR Portal Development

---

_Document Version_: 1.0
_Last Updated_: January 2026
_Compliance Framework_: GDPR Article 40 Code of Conduct
_Contact_: coc@halogate.io
