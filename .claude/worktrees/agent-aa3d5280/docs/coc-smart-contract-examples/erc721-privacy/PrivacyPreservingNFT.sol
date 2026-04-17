// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title PrivacyPreservingNFT
 * @notice GDPR-compliant NFT implementation with privacy-preserving features
 * @dev Implements CoC Section 6 requirements for smart contract privacy
 *
 * Key Features:
 * - Off-chain metadata storage (IPFS/database)
 * - On-chain commitment only (hash)
 * - Metadata update/deletion support
 * - Minimal event emissions (no PII)
 * - Access controls for sensitive functions
 * - Emergency pause for privacy incidents
 *
 * Privacy Architecture:
 * ┌─────────────────┐         ┌────────────────┐
 * │  Blockchain     │         │  Off-Chain DB   │
 * │                 │         │                 │
 * │ Token ID: 1     │─────────│ Metadata:       │
 * │ MetadataHash:   │ hash    │ {name, image,   │
 * │ 0xabc...       │  only   │  description}   │
 * │                 │         │ ▲ Encrypted     │
 * └─────────────────┘         └─│───────────────┘
 *                                │
 *                                │ Crypto-shredding on erasure
 */
contract PrivacyPreservingNFT is ERC721, AccessControl, Pausable {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant PRIVACY_OFFICER_ROLE = keccak256("PRIVACY_OFFICER");

    struct TokenMetadata {
        bytes32 metadataHash;      // Hash of off-chain metadata
        string metadataURI;        // Pointer to off-chain storage (IPFS CID or DB ID)
        uint256 lastUpdated;
        bool erased;               // Soft delete flag for GDPR erasure
    }

    // Token ID => Metadata
    mapping(uint256 => TokenMetadata) private _tokenMetadata;

    // Counter for token IDs
    uint256 private _nextTokenId;

    // Events emit minimal data (no PII)
    event TokenMintedWithMetadata(
        uint256 indexed tokenId,
        address indexed to,
        bytes32 indexed metadataHash,
        uint256 timestamp
    );

    event MetadataUpdated(
        uint256 indexed tokenId,
        bytes32 indexed oldHash,
        bytes32 indexed newHash,
        uint256 timestamp
    );

    event MetadataErased(
        uint256 indexed tokenId,
        address indexed requester,
        uint256 timestamp
    );

    event PrivacyIncident(
        string incidentType,
        uint256 timestamp,
        address reporter
    );

    constructor(
        string memory name,
        string memory symbol
    ) ERC721(name, symbol) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(PRIVACY_OFFICER_ROLE, msg.sender);
    }

    /**
     * @notice Mint NFT with privacy-preserving metadata
     * @dev Stores hash only on-chain, actual metadata off-chain
     * @param to Recipient address
     * @param metadataHash Hash of off-chain metadata (keccak256)
     * @param metadataURI Pointer to off-chain storage (IPFS CID or DB ID)
     * @return tokenId The minted token ID
     */
    function safeMint(
        address to,
        bytes32 metadataHash,
        string memory metadataURI
    ) external onlyRole(MINTER_ROLE) whenNotPaused returns (uint256) {
        uint256 tokenId = _nextTokenId++;

        _safeMint(to, tokenId);

        _tokenMetadata[tokenId] = TokenMetadata({
            metadataHash: metadataHash,
            metadataURI: metadataURI,
            lastUpdated: block.timestamp,
            erased: false
        });

        emit TokenMintedWithMetadata(
            tokenId,
            to,
            metadataHash,
            block.timestamp
        );

        return tokenId;
    }

    /**
     * @notice Update metadata (GDPR Article 16 - Right to Rectification)
     * @dev Only token owner can update
     * @param tokenId Token to update
     * @param newMetadataHash New metadata hash
     * @param newMetadataURI New metadata URI
     */
    function updateMetadata(
        uint256 tokenId,
        bytes32 newMetadataHash,
        string memory newMetadataURI
    ) external {
        require(ownerOf(tokenId) == msg.sender, "Not token owner");
        require(!_tokenMetadata[tokenId].erased, "Metadata erased");

        bytes32 oldHash = _tokenMetadata[tokenId].metadataHash;

        _tokenMetadata[tokenId] = TokenMetadata({
            metadataHash: newMetadataHash,
            metadataURI: newMetadataURI,
            lastUpdated: block.timestamp,
            erased: false
        });

        emit MetadataUpdated(tokenId, oldHash, newMetadataHash, block.timestamp);
    }

    /**
     * @notice Erase metadata (GDPR Article 17 - Right to Erasure)
     * @dev Soft delete on-chain, actual deletion via crypto-shredding off-chain
     * @param tokenId Token whose metadata to erase
     */
    function eraseMetadata(uint256 tokenId) external {
        require(
            ownerOf(tokenId) == msg.sender ||
            hasRole(PRIVACY_OFFICER_ROLE, msg.sender),
            "Unauthorized"
        );
        require(!_tokenMetadata[tokenId].erased, "Already erased");

        _tokenMetadata[tokenId].erased = true;
        _tokenMetadata[tokenId].metadataHash = bytes32(0);
        _tokenMetadata[tokenId].metadataURI = "";

        emit MetadataErased(tokenId, msg.sender, block.timestamp);

        // Off-chain system monitors this event and triggers crypto-shredding
    }

    /**
     * @notice Get token metadata (GDPR Article 15 - Right of Access)
     * @dev Returns metadata only if not erased and caller is owner
     * @param tokenId Token to query
     * @return metadata TokenMetadata struct
     */
    function getMetadata(uint256 tokenId)
        external
        view
        returns (TokenMetadata memory)
    {
        require(_exists(tokenId), "Token does not exist");
        require(
            ownerOf(tokenId) == msg.sender ||
            hasRole(PRIVACY_OFFICER_ROLE, msg.sender),
            "Not authorized"
        );
        require(!_tokenMetadata[tokenId].erased, "Metadata erased");

        return _tokenMetadata[tokenId];
    }

    /**
     * @notice Verify metadata integrity
     * @dev Allows anyone to verify metadata hasn't been tampered with
     * @param tokenId Token to verify
     * @param metadata The claimed metadata (from off-chain storage)
     * @return bool True if metadata matches stored hash
     */
    function verifyMetadata(uint256 tokenId, bytes memory metadata)
        external
        view
        returns (bool)
    {
        require(_exists(tokenId), "Token does not exist");
        require(!_tokenMetadata[tokenId].erased, "Metadata erased");

        bytes32 computedHash = keccak256(metadata);
        return computedHash == _tokenMetadata[tokenId].metadataHash;
    }

    /**
     * @notice Emergency pause for privacy incidents
     * @dev Only privacy officer can pause
     * @param incidentDescription Description of privacy incident
     */
    function pauseForPrivacyIncident(string memory incidentDescription)
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
    {
        _pause();
        emit PrivacyIncident(incidentDescription, block.timestamp, msg.sender);
    }

    /**
     * @notice Resume after privacy incident resolved
     * @dev Only privacy officer can unpause
     */
    function unpauseAfterResolution()
        external
        onlyRole(PRIVACY_OFFICER_ROLE)
    {
        _unpause();
    }

    /**
     * @notice Check if metadata has been erased
     * @param tokenId Token to check
     * @return bool True if metadata erased
     */
    function isMetadataErased(uint256 tokenId) external view returns (bool) {
        require(_exists(tokenId), "Token does not exist");
        return _tokenMetadata[tokenId].erased;
    }

    /**
     * @notice Export all data for portability (GDPR Article 20)
     * @dev Returns all tokens owned by caller with metadata
     * @param owner Address to export data for
     * @return tokenIds Array of token IDs
     * @return metadataHashes Array of metadata hashes
     * @return metadataURIs Array of metadata URIs
     */
    function exportDataForPortability(address owner)
        external
        view
        returns (
            uint256[] memory tokenIds,
            bytes32[] memory metadataHashes,
            string[] memory metadataURIs
        )
    {
        require(
            msg.sender == owner ||
            hasRole(PRIVACY_OFFICER_ROLE, msg.sender),
            "Not authorized"
        );

        uint256 balance = balanceOf(owner);
        tokenIds = new uint256[](balance);
        metadataHashes = new bytes32[](balance);
        metadataURIs = new string[](balance);

        uint256 index = 0;
        for (uint256 i = 0; i < _nextTokenId; i++) {
            if (_exists(i) && ownerOf(i) == owner) {
                tokenIds[index] = i;
                metadataHashes[index] = _tokenMetadata[i].metadataHash;
                metadataURIs[index] = _tokenMetadata[i].metadataURI;
                index++;
            }
        }

        return (tokenIds, metadataHashes, metadataURIs);
    }

    // Override required by Solidity
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function _exists(uint256 tokenId) internal view returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }
}

/**
 * @title Off-Chain Integration Guide
 *
 * This contract requires off-chain components for full GDPR compliance:
 *
 * 1. METADATA STORAGE:
 *    - Store actual metadata in encrypted database or IPFS
 *    - Encrypt with DEK (Data Encryption Key) per CoC Section 3
 *    - Store DEK in HSM (Hardware Security Module)
 *
 * 2. EVENT MONITORING:
 *    - Monitor MetadataErased events
 *    - Trigger crypto-shredding: destroy DEK in HSM
 *    - Generate destruction certificate per CoC Requirement 3.3
 *
 * 3. API ENDPOINTS:
 *    - GET /metadata/{tokenId} - Retrieve and decrypt metadata
 *    - POST /metadata/{tokenId} - Update metadata (re-encrypt, update hash)
 *    - DELETE /metadata/{tokenId} - Erase metadata (destroy keys)
 *    - GET /metadata/{tokenId}/verify - Verify metadata integrity
 *
 * 4. DSAR HANDLING:
 *    - Access: Call getMetadata() + decrypt off-chain data
 *    - Rectification: Call updateMetadata() + update off-chain
 *    - Erasure: Call eraseMetadata() + crypto-shred off-chain
 *    - Portability: Call exportDataForPortability() + decrypt
 *
 * EXAMPLE OFF-CHAIN ARCHITECTURE:
 *
 * ┌──────────────────────────────────────────────────┐
 * │                  User Request                    │
 * └────────────────────┬─────────────────────────────┘
 *                      │
 *                      ▼
 * ┌──────────────────────────────────────────────────┐
 * │              API Gateway (Node.js)               │
 * │  - Authentication                                │
 * │  - Rate limiting                                 │
 * │  - DSAR request handling                         │
 * └────────────────────┬─────────────────────────────┘
 *                      │
 *          ┌───────────┴───────────┐
 *          ▼                       ▼
 * ┌─────────────────┐    ┌─────────────────┐
 * │  Smart Contract │    │    Database     │
 * │  (This file)    │    │  + Encryption   │
 * │  - Hash storage │    │  - Encrypted    │
 * │  - Ownership    │    │    metadata     │
 * │  - Events       │    │  - DEK refs     │
 * └─────────────────┘    └────────┬────────┘
 *                                 │
 *                                 ▼
 *                        ┌─────────────────┐
 *                        │   HSM (AWS      │
 *                        │   CloudHSM)     │
 *                        │  - DEK storage  │
 *                        │  - Key rotation │
 *                        │  - Destruction  │
 *                        └─────────────────┘
 */
