// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title PrivacyKYCRegistry
 * @notice GDPR-compliant KYC registry using hash commitments
 * @dev Implements CoC Section 4 requirements for on-chain/off-chain data handling
 *
 * Architecture:
 * ┌─────────────────────────────────────────────────────┐
 * │  ON-CHAIN (Public Blockchain)                       │
 * │                                                      │
 * │  User Address: 0xabc123...                          │
 * │  KYC Hash: keccak256(encrypted_kyc_data)           │
 * │  Status: Approved | Rejected | Pending              │
 * │  Level: 1 | 2 | 3  (verification level)            │
 * │  Expiry: timestamp                                  │
 * │                                                      │
 * │  ❌ NO: Name, DOB, SSN, passport#, address         │
 * │  ✅ YES: Hash commitments only                      │
 * └──────────────────┬──────────────────────────────────┘
 *                    │
 *                    │ Off-chain resolution
 *                    ▼
 * ┌──────────────────────────────────────────────────────┐
 * │  OFF-CHAIN (Encrypted Database)                      │
 * │                                                       │
 * │  {                                                    │
 * │    "wallet": "0xabc123",                             │
 * │    "kyc_hash": "0xdef456",  ← matches on-chain      │
 * │    "encrypted_data": {                               │
 * │      "nonce": "...",                                 │
 * │      "ciphertext": "...", ← AES-256-GCM             │
 * │      "dek_id": "hsm-key-uuid"                       │
 * │    },                                                │
 * │    "plaintext_data": {  ← Decrypted for internal use│
 * │      "full_name": "Alice Smith",                    │
 * │      "dob": "1990-01-15",                           │
 * │      "ssn": "123-45-6789",                          │
 * │      "passport": "AB1234567",                       │
 * │      "address": "123 Main St...",                   │
 * │      "documents": ["id_scan.pdf", ...]              │
 * │    }                                                 │
 * │  }                                                   │
 * └──────────────────────────────────────────────────────┘
 *
 * CRYPTO-SHREDDING on erasure:
 * 1. User requests deletion
 * 2. Destroy DEK in HSM
 * 3. Ciphertext becomes permanent gibberish
 * 4. On-chain hash remains (doesn't reveal PII)
 */
contract PrivacyKYCRegistry is AccessControl, Pausable {
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER");
    bytes32 public constant PRIVACY_OFFICER_ROLE = keccak256("PRIVACY_OFFICER");

    enum KYCStatus { None, Pending, Approved, Rejected, Expired, Revoked }
    enum KYCLevel { None, Basic, Intermediate, Advanced }

    struct KYCRecord {
        bytes32 kycHash;           // Hash of encrypted off-chain KYC data
        KYCStatus status;
        KYCLevel level;
        uint256 approvedAt;
        uint256 expiresAt;
        address approvedBy;
        bool erased;               // Soft delete flag
        uint256 version;           // Version number for updates
    }

    mapping(address => KYCRecord) private kycRecords;

    // Events emit minimal data (no PII)
    event KYCSubmitted(
        address indexed user,
        bytes32 indexed kycHash,
        uint256 timestamp
    );

    event KYCApproved(
        address indexed user,
        KYCLevel level,
        address indexed approver,
        uint256 timestamp,
        uint256 expiresAt
    );

    event KYCRejected(
        address indexed user,
        address indexed rejector,
        uint256 timestamp
    );

    event KYCRevoked(
        address indexed user,
        address indexed revoker,
        string reason,  // Generic reason, not PII
        uint256 timestamp
    );

    event KYCUpdated(
        address indexed user,
        bytes32 indexed oldHash,
        bytes32 indexed newHash,
        uint256 version,
        uint256 timestamp
    );

    event KYCErased(
        address indexed user,
        uint256 timestamp
    );

    event KYCVerificationAttempt(
        address indexed verifier,
        address indexed user,
        bool success,
        uint256 timestamp
    );

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(VERIFIER_ROLE, msg.sender);
        _grantRole(PRIVACY_OFFICER_ROLE, msg.sender);
    }

    /**
     * @notice Submit KYC for verification
     * @dev User submits hash of their encrypted KYC data
     * @param kycHash Hash of off-chain KYC data
     */
    function submitKYC(bytes32 kycHash) external whenNotPaused {
        require(kycHash != bytes32(0), "Invalid hash");
        require(
            kycRecords[msg.sender].status == KYCStatus.None ||
            kycRecords[msg.sender].erased,
            "KYC already submitted"
        );

        kycRecords[msg.sender] = KYCRecord({
            kycHash: kycHash,
            status: KYCStatus.Pending,
            level: KYCLevel.None,
            approvedAt: 0,
            expiresAt: 0,
            approvedBy: address(0),
            erased: false,
            version: 1
        });

        emit KYCSubmitted(msg.sender, kycHash, block.timestamp);
    }

    /**
     * @notice Approve KYC after off-chain verification
     * @dev Only authorized verifiers can approve
     * @param user User address to approve
     * @param level KYC level (Basic, Intermediate, Advanced)
     * @param validityPeriod How long KYC is valid (seconds)
     */
    function approveKYC(
        address user,
        KYCLevel level,
        uint256 validityPeriod
    ) external onlyRole(VERIFIER_ROLE) {
        require(kycRecords[user].status == KYCStatus.Pending, "Not pending");
        require(level != KYCLevel.None, "Invalid level");
        require(validityPeriod > 0, "Invalid validity period");

        uint256 expiresAt = block.timestamp + validityPeriod;

        kycRecords[user].status = KYCStatus.Approved;
        kycRecords[user].level = level;
        kycRecords[user].approvedAt = block.timestamp;
        kycRecords[user].expiresAt = expiresAt;
        kycRecords[user].approvedBy = msg.sender;

        emit KYCApproved(user, level, msg.sender, block.timestamp, expiresAt);
    }

    /**
     * @notice Reject KYC application
     * @param user User address to reject
     */
    function rejectKYC(address user)
        external
        onlyRole(VERIFIER_ROLE)
    {
        require(kycRecords[user].status == KYCStatus.Pending, "Not pending");

        kycRecords[user].status = KYCStatus.Rejected;

        emit KYCRejected(user, msg.sender, block.timestamp);

        // Off-chain system notifies user of rejection reason (not on-chain)
    }

    /**
     * @notice Revoke KYC (e.g., suspicious activity, expired documents)
     * @param user User to revoke
     * @param reason Generic reason (not specific PII)
     */
    function revokeKYC(address user, string memory reason)
        external
        onlyRole(VERIFIER_ROLE)
    {
        require(
            kycRecords[user].status == KYCStatus.Approved,
            "Not approved"
        );

        kycRecords[user].status = KYCStatus.Revoked;

        emit KYCRevoked(user, msg.sender, reason, block.timestamp);
    }

    /**
     * @notice Update KYC data (GDPR Article 16 - Right to Rectification)
     * @dev User or verifier can update KYC data
     * @param newKycHash Hash of updated KYC data
     */
    function updateKYC(bytes32 newKycHash) external {
        require(!kycRecords[msg.sender].erased, "KYC erased");
        require(newKycHash != bytes32(0), "Invalid hash");

        bytes32 oldHash = kycRecords[msg.sender].kycHash;
        kycRecords[msg.sender].kycHash = newKycHash;
        kycRecords[msg.sender].version++;

        // Status remains same, but data updated
        emit KYCUpdated(
            msg.sender,
            oldHash,
            newKycHash,
            kycRecords[msg.sender].version,
            block.timestamp
        );
    }

    /**
     * @notice Erase KYC data (GDPR Article 17 - Right to Erasure)
     * @dev Soft delete on-chain, triggers crypto-shredding off-chain
     */
    function eraseKYC() external {
        require(!kycRecords[msg.sender].erased, "Already erased");

        kycRecords[msg.sender].erased = true;
        kycRecords[msg.sender].kycHash = bytes32(0);
        kycRecords[msg.sender].status = KYCStatus.None;
        kycRecords[msg.sender].level = KYCLevel.None;

        emit KYCErased(msg.sender, block.timestamp);

        // Off-chain system:
        // 1. Monitors KYCErased event
        // 2. Destroys DEK in HSM (crypto-shredding)
        // 3. Generates destruction certificate
        // 4. Notifies user
    }

    /**
     * @notice Get KYC status (GDPR Article 15 - Right of Access)
     * @dev Returns on-chain record only (not off-chain PII)
     * @param user Address to check
     * @return record KYCRecord struct
     */
    function getKYCStatus(address user)
        external
        view
        returns (KYCRecord memory)
    {
        return kycRecords[user];
    }

    /**
     * @notice Check if user's KYC is approved and valid
     * @param user Address to check
     * @return bool True if KYC approved and not expired
     */
    function isKYCValid(address user) public view returns (bool) {
        KYCRecord memory record = kycRecords[user];

        return !record.erased &&
               record.status == KYCStatus.Approved &&
               block.timestamp < record.expiresAt;
    }

    /**
     * @notice Check if user meets minimum KYC level
     * @param user Address to check
     * @param minLevel Minimum required level
     * @return bool True if user meets or exceeds level
     */
    function hasKYCLevel(address user, KYCLevel minLevel)
        external
        view
        returns (bool)
    {
        if (!isKYCValid(user)) return false;
        return uint(kycRecords[user].level) >= uint(minLevel);
    }

    /**
     * @notice Verify KYC data integrity
     * @dev Allows off-chain system to prove data hasn't been tampered with
     * @param user User to verify
     * @param kycData The claimed KYC data (from off-chain)
     * @return bool True if data matches stored hash
     */
    function verifyKYCData(address user, bytes memory kycData)
        external
        returns (bool)
    {
        require(!kycRecords[user].erased, "KYC erased");

        bytes32 computedHash = keccak256(kycData);
        bool valid = computedHash == kycRecords[user].kycHash;

        emit KYCVerificationAttempt(msg.sender, user, valid, block.timestamp);

        return valid;
    }

    /**
     * @notice Export KYC data for portability (GDPR Article 20)
     * @dev Returns hash that off-chain system uses to generate export
     * @return exportHash Unique identifier for export request
     */
    function exportKYCData() external view returns (bytes32) {
        require(!kycRecords[msg.sender].erased, "KYC erased");

        bytes32 exportHash = keccak256(abi.encodePacked(
            msg.sender,
            kycRecords[msg.sender].kycHash,
            block.timestamp
        ));

        // Off-chain system monitors and generates export package
        return exportHash;
    }

    /**
     * @notice Pause for privacy incident
     */
    function pauseForIncident()
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
    {
        _pause();
    }

    /**
     * @notice Unpause after incident resolved
     */
    function unpauseAfterResolution()
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
    {
        _unpause();
    }

    /**
     * @notice Modifier to restrict functions to KYC-verified users
     */
    modifier onlyKYCVerified() {
        require(isKYCValid(msg.sender), "KYC verification required");
        _;
    }

    /**
     * @notice Example function requiring KYC
     */
    function restrictedFunction() external onlyKYCVerified {
        // Function logic here
        // Only users with valid KYC can call this
    }
}

/**
 * @title Off-Chain KYC System Integration
 *
 * COMPLETE KYC FLOW:
 *
 * 1. USER REGISTRATION:
 *    ┌─────────────────────────────────────┐
 *    │ User creates account                │
 *    │ Generates wallet                    │
 *    └──────────────┬──────────────────────┘
 *                   │
 *                   ▼
 *    ┌─────────────────────────────────────┐
 *    │ User uploads KYC documents:         │
 *    │ - Passport scan                     │
 *    │ - Proof of address                  │
 *    │ - Selfie                            │
 *    └──────────────┬──────────────────────┘
 *                   │
 *                   ▼
 *    ┌─────────────────────────────────────┐
 *    │ Off-chain system:                   │
 *    │ 1. Validates documents              │
 *    │ 2. Extracts PII                     │
 *    │ 3. Encrypts with DEK                │
 *    │ 4. Stores in database               │
 *    │ 5. Computes hash                    │
 *    └──────────────┬──────────────────────┘
 *                   │
 *                   ▼
 *    ┌─────────────────────────────────────┐
 *    │ User calls submitKYC(hash)          │
 *    │ ✅ Hash committed on-chain          │
 *    └─────────────────────────────────────┘
 *
 * 2. VERIFIER REVIEW:
 *    ┌─────────────────────────────────────┐
 *    │ KYC Verifier (human or AI):         │
 *    │ 1. Decrypts KYC data                │
 *    │ 2. Validates identity               │
 *    │ 3. Checks sanctions lists           │
 *    │ 4. Assigns KYC level                │
 *    └──────────────┬──────────────────────┘
 *                   │
 *                   ▼
 *    ┌─────────────────────────────────────┐
 *    │ Verifier calls approveKYC() or      │
 *    │ rejectKYC() on smart contract       │
 *    └─────────────────────────────────────┘
 *
 * 3. USAGE:
 *    ┌─────────────────────────────────────┐
 *    │ User calls restrictedFunction()     │
 *    └──────────────┬──────────────────────┘
 *                   │
 *                   ▼
 *    ┌─────────────────────────────────────┐
 *    │ Smart contract checks:              │
 *    │ isKYCValid(user) == true?           │
 *    └──────────────┬──────────────────────┘
 *                   │
 *          ┌────────┴────────┐
 *          ▼                 ▼
 *       ✅ YES             ❌ NO
 *    Allow access      Reject access
 *
 * 4. DATA ERASURE:
 *    ┌─────────────────────────────────────┐
 *    │ User calls eraseKYC()               │
 *    └──────────────┬──────────────────────┘
 *                   │
 *                   ▼
 *    ┌─────────────────────────────────────┐
 *    │ Event listener detects KYCErased    │
 *    └──────────────┬──────────────────────┘
 *                   │
 *                   ▼
 *    ┌─────────────────────────────────────┐
 *    │ Off-chain system:                   │
 *    │ 1. Destroys DEK in HSM              │
 *    │ 2. Ciphertext becomes gibberish     │
 *    │ 3. Generates certificate            │
 *    │ 4. Notifies user                    │
 *    └─────────────────────────────────────┘
 *
 * DATABASE SCHEMA:
 *
 * Table: kyc_records
 * ┌──────────────────┬──────────────────┬─────────────────┐
 * │ wallet_address   │ kyc_hash         │ encrypted_data  │
 * ├──────────────────┼──────────────────┼─────────────────┤
 * │ 0xabc123...      │ 0xdef456...      │ {nonce, cipher} │
 * │ VARCHAR(42)      │ VARCHAR(66)      │ JSONB           │
 * └──────────────────┴──────────────────┴─────────────────┘
 *
 * Table: kyc_decrypted (access controlled)
 * ┌──────────────────┬─────────────┬──────────────┬───────────┐
 * │ wallet_address   │ full_name   │ date_of_birth│ documents │
 * ├──────────────────┼─────────────┼──────────────┼───────────┤
 * │ 0xabc123...      │ Alice Smith │ 1990-01-15   │ [urls]    │
 * │ REFERENCES kyc   │ TEXT        │ DATE         │ TEXT[]    │
 * └──────────────────┴─────────────┴──────────────┴───────────┘
 *
 * ENCRYPTION DETAILS:
 *
 * Encryption:
 * - Algorithm: AES-256-GCM
 * - Key: Generated per user (DEK)
 * - Key storage: AWS CloudHSM
 * - Key hierarchy: Master → KEK → DEK
 *
 * Decryption (authorized access only):
 * 1. Retrieve DEK from HSM
 * 2. Decrypt ciphertext
 * 3. Return plaintext to authorized party
 * 4. Log access (audit trail)
 *
 * Crypto-Shredding:
 * 1. Receive erasure request
 * 2. Call HSM API: destroyKey(DEK_ID)
 * 3. Verify destruction
 * 4. Generate certificate with:
 *    - Key ID
 *    - Destruction timestamp
 *    - Cryptographic proof (hash of destroyed key)
 *    - Digital signature
 *
 * KYC LEVELS:
 *
 * Level 1 (Basic):
 * - Email verification
 * - Phone verification
 * - Basic identity check
 * - Use case: Low-risk transactions (<$1,000)
 *
 * Level 2 (Intermediate):
 * - Government ID verification
 * - Proof of address
 * - Liveness check (selfie)
 * - Use case: Medium-risk transactions ($1,000-$10,000)
 *
 * Level 3 (Advanced):
 * - Enhanced due diligence
 * - Source of funds verification
 * - Ongoing monitoring
 * - Use case: High-risk transactions (>$10,000), institutional
 *
 * GDPR COMPLIANCE CHECKLIST:
 * ✅ CoC 4.1: Data inventory (on-chain hashes, off-chain PII)
 * ✅ CoC 4.2: Data minimization (hash commitments only)
 * ✅ CoC 4.4: Linkage analysis (KYC creates wallet-to-person linkage)
 * ✅ CoC 4.5: Retention periods (KYC expires after validityPeriod)
 * ✅ CoC 5.1: KYC linkage classified as personal data
 * ✅ CoC 5.5: Consent mechanism (implicit in submitKYC)
 * ✅ CoC 2.1: Access interface (getKYCStatus)
 * ✅ CoC 2.2: Rectification (updateKYC)
 * ✅ CoC 2.3: Erasure (eraseKYC + crypto-shredding)
 * ✅ CoC 3.1-3.7: Crypto-shredding standards (off-chain)
 * ✅ CoC 6.5: Emergency pause mechanism
 */
