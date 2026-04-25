# Appendix A: Extended Glossary

**GDPR Article 40 Code of Conduct for Blockchain Industry**
**Version**: 1.0
**Date**: January 2026

---

## Purpose

This glossary provides comprehensive, technically detailed definitions of terms used throughout the GDPR Article 40 Code of Conduct for the blockchain industry. These definitions expand upon the core definitions in the main Code document and provide additional context for implementation.

---

## Technical & Blockchain Terms

### Blockchain

**Basic Definition**: A distributed ledger system using cryptographic linking to create an immutable chain of transaction records across a decentralized network.

**Extended Definition**: A peer-to-peer network where transaction data is organized into blocks that are cryptographically linked using hash functions (e.g., SHA-256), creating a tamper-evident chain. Each block contains a cryptographic hash of the previous block, timestamp, and transaction data. Consensus mechanisms (Proof of Work, Proof of Stake, etc.) ensure agreement on the canonical chain state among distributed participants. From a GDPR perspective, blockchains present unique challenges due to their:

- **Immutability**: Once data is written and confirmed, it cannot be altered or deleted
- **Decentralization**: No single entity controls the network
- **Transparency**: Transaction data is typically visible to all network participants
- **Persistence**: Data is replicated across multiple nodes globally

**GDPR Implications**: Raises questions about data controller identification, right to erasure compliance, and jurisdictional enforcement.

### Centralized Cryptocurrency Exchange (CEX)

**Basic Definition**: A service provider operating a custodial trading platform for crypto-assets with central control over user funds and transaction execution.

**Extended Definition**: A business entity that:

- Maintains custody of customer crypto-assets in pooled or segregated wallets
- Operates an order book matching buyers and sellers
- Conducts Know Your Customer (KYC) and Anti-Money Laundering (AML) procedures
- Processes fiat-to-crypto and crypto-to-crypto conversions
- Maintains customer account databases with personal data
- Executes transactions on behalf of customers

**Examples**: Coinbase, Binance, Kraken, Bitfinex

**GDPR Role**: Typically acts as Data Controller for customer account information and transaction records.

**Personal Data Processed**:

- Identity documents (passport, driver's license)
- Proof of address documents
- Biometric data (facial recognition for verification)
- Financial transaction history
- Wallet addresses associated with customer accounts
- IP addresses and device identifiers
- Trading patterns and behavioral data

### Crypto-Shredding

**Basic Definition**: The practice of rendering personal data permanently inaccessible by destroying cryptographic keys used to encrypt that data, achieving functional equivalence to data deletion.

**Extended Definition**: A GDPR-compliant method for satisfying the right to erasure (Article 17) when direct data deletion is technically infeasible (e.g., on-chain data). The process involves:

1. **Encryption Architecture**:
   - Data is encrypted using AES-256-GCM or ChaCha20-Poly1305
   - Encryption keys are stored separately from encrypted data
   - Multi-tier key hierarchy (Master Key → Key Encryption Key → Data Encryption Key)

2. **Key Destruction Process**:
   - Cryptographic keys are permanently destroyed within 72 hours of verified erasure request
   - Hardware Security Module (HSM) generates destruction certificate
   - All key copies across backup systems are wiped
   - Destruction is logged in immutable audit trail

3. **Result**: Encrypted data remains technically present but is cryptographically impossible to decrypt, achieving "functional deletion" as recognized by European Data Protection Board (EDPB).

**Standards**: FIPS 140-2 Level 2+ HSM, NIST SP 800-88 media sanitization guidelines

**Verification**: Annual third-party audits to verify crypto-shredding procedures

### Cryptocurrency

**Basic Definition**: A digital representation of value secured by cryptographic techniques and recorded on a blockchain.

**Extended Definition**: A digital asset that:

- Uses cryptography for security and verification
- Exists as entries on a distributed ledger (blockchain)
- Can be transferred peer-to-peer without intermediaries
- May serve as medium of exchange, store of value, or utility token
- Is secured by private keys controlled by holders

**Categories**:

- **Native Coins**: Bitcoin (BTC), Ether (ETH), native to their blockchain
- **Tokens**: ERC-20, ERC-721 tokens built on existing blockchains
- **Stablecoins**: Tether (USDT), USD Coin (USDC) pegged to fiat currency
- **Privacy Coins**: Monero (XMR), Zcash (ZEC) with enhanced anonymity
- **Utility Tokens**: Grant access to specific services or protocols

**GDPR Relevance**: Wallet addresses used to hold cryptocurrency may constitute personal data when linked to identifiable individuals.

### DAO (Decentralized Autonomous Organization)

**Basic Definition**: An organization governed by smart contracts and token holder voting without traditional hierarchical management.

**Extended Definition**: A blockchain-based organizational structure where:

- **Governance**: Token holders vote on proposals (e.g., protocol upgrades, treasury spending)
- **Execution**: Smart contracts automatically implement approved decisions
- **Transparency**: All proposals, votes, and treasury transactions are on-chain and public
- **Membership**: Typically permissionless—anyone can acquire governance tokens
- **Legal Structure**: Often lacks formal legal entity, creating GDPR challenges

**GDPR Challenges**:

- **Data Controller Identification**: Who is responsible for personal data processing?
- **Representation**: Who receives and responds to data subject requests?
- **Liability**: How are fines imposed on decentralized entities?
- **Consensus**: Can GDPR obligations be executed via smart contract voting?

**Examples**: MakerDAO, Compound, Uniswap governance systems

### Decentralized Finance (DeFi)

**Basic Definition**: Financial applications and services built on blockchain networks enabling peer-to-peer financial transactions without traditional intermediaries.

**Extended Definition**: An ecosystem of financial protocols including:

**Core Services**:

- **Lending/Borrowing**: Aave, Compound (algorithmic interest rates)
- **Decentralized Exchanges (DEX)**: Uniswap, Curve (automated market makers)
- **Derivatives**: dYdX, Synthetix (synthetic assets and perpetual contracts)
- **Stablecoins**: DAI, FRAX (algorithmic or collateralized stable value)
- **Yield Farming**: Liquidity provision rewarded with protocol tokens
- **Staking**: Lock tokens to secure networks and earn rewards

**GDPR Considerations**:

- **Wallet Addresses as Personal Data**: When addresses can be linked to individuals
- **Transaction Transparency**: All DeFi activity is publicly visible on-chain
- **KYC Requirements**: Some protocols implement permissioned access via KYC
- **Data Controller Ambiguity**: Protocol developers, DAO governors, or front-end operators?

### NFT (Non-Fungible Token)

**Basic Definition**: A unique, non-interchangeable cryptographic token representing ownership of a specific digital or physical asset.

**Extended Definition**: A blockchain token (commonly ERC-721 or ERC-1155 standard) that:

- Has unique identifier (token ID) distinguishing it from all other tokens
- Represents ownership or rights to specific assets (art, music, collectibles, real estate)
- Contains metadata (often stored off-chain via IPFS or centralized servers)
- Can be transferred peer-to-peer on blockchain networks
- May include royalty mechanisms for creators on secondary sales

**Common Architectures**:

1. **On-Chain Metadata**: All data stored directly on blockchain (expensive, immutable)
2. **IPFS Metadata**: Metadata stored on InterPlanetary File System (decentralized, content-addressed)
3. **Centralized Metadata**: Metadata on private servers (mutable, GDPR-compliant deletion possible)
4. **Hybrid**: Token on-chain, metadata off-chain with hash commitment

**Personal Data Risks**:

- Metadata may contain PII (creator names, biometric art, location data)
- Ownership history links wallet addresses to individuals
- Transfer events emit publicly visible on-chain data

### Off-Chain Data

**Basic Definition**: Personal data stored in traditional databases, cloud storage, or other systems external to the blockchain but potentially linked to on-chain records.

**Extended Definition**: Data residing in:

- **Centralized Databases**: PostgreSQL, MongoDB, MySQL (full CRUD operations possible)
- **Cloud Storage**: AWS S3, Google Cloud Storage, Azure Blob (files, images, documents)
- **Distributed Storage**: IPFS, Arweave, Filecoin (content-addressed, replicated)
- **Encrypted Databases**: Data encrypted at rest with keys in HSM
- **Legacy Systems**: Integration with existing enterprise databases

**GDPR Advantages**:

- ✅ Data can be updated (Article 16 - Right to Rectification)
- ✅ Data can be deleted (Article 17 - Right to Erasure)
- ✅ Access can be controlled via permissions
- ✅ Encryption keys can be destroyed (crypto-shredding)
- ✅ Data can be ported in machine-readable format (Article 20)

**Best Practice**: Store only hash commitments or encrypted references on-chain, with full personal data off-chain.

### On-Chain Data

**Basic Definition**: Data written directly to a blockchain as part of transaction records, smart contract storage, or event logs, typically immutable once confirmed.

**Extended Definition**: Data permanently recorded on blockchain including:

**Transaction Data**:

- Sender and recipient wallet addresses
- Transaction amounts and fees
- Timestamps and block numbers
- Transaction metadata (memos, tags)

**Smart Contract Storage**:

- Contract state variables
- Mapping entries (e.g., address → balance)
- Struct data in contract storage

**Event Logs**:

- Emitted by smart contracts during execution
- Indexed for efficient querying
- Often contain addresses, amounts, identifiers

**GDPR Challenges**:

- ❌ Immutability prevents deletion (conflicts with Article 17)
- ❌ Global replication across thousands of nodes
- ❌ No single controller with deletion authority
- ❌ Public visibility (conflicts with data minimization)
- ❌ Permanent persistence

**Mitigation Strategies**:

- Store only pseudonymous identifiers on-chain (e.g., hashes)
- Use crypto-shredding for off-chain data
- Implement access controls for data retrieval
- Minimize personal data in smart contract events

### Personal Data

**Basic Definition**: As defined in GDPR Article 4(1), any information relating to an identified or identifiable natural person.

**Extended Definition in Blockchain Context**:

**Directly Identifying Data**:

- Names, email addresses, physical addresses
- Government ID numbers (passport, social security)
- Biometric data (fingerprints, facial recognition, voice prints)
- Financial account numbers, credit card details

**Indirectly Identifying Data (Blockchain-Specific)**:

- **Wallet Addresses**: Public keys that can be linked to individuals through:
  - KYC/AML records at exchanges
  - IP address correlation during transaction broadcast
  - On-chain transaction graph analysis
  - Social media associations (e.g., ENS domains)
- **Transaction Patterns**: Behavioral fingerprints revealing identity
- **NFT Metadata**: Artwork containing likeness, location data
- **Smart Contract Interactions**: Revealing user preferences, activities

**EDPB Guidance**: "Information that is apparently meaningless but can be combined with other information to identify a person constitutes personal data" (EDPB Guidelines 4/2019)

**Examples of Blockchain Personal Data**:

- Ethereum address linked to Twitter profile via ENS domain
- Bitcoin transaction history revealing spending patterns
- NFT containing photograph of identifiable person
- DAO governance votes revealing political preferences

### Privacy-Enhancing Technology (PET)

**Basic Definition**: Technical measures that protect personal data by minimizing processing, enabling selective disclosure, or preventing unnecessary identification.

**Extended Definition - Blockchain-Specific PETs**:

**1. Zero-Knowledge Proofs (ZKP)**:

- Prove statements without revealing underlying data
- Examples: zk-SNARKs (Zcash), zk-STARKs (StarkNet)
- Use Cases: Private transactions, identity verification, compliance proofs

**2. Secure Multi-Party Computation (MPC)**:

- Multiple parties compute function without revealing inputs
- Examples: Threshold signatures, distributed key generation
- Use Cases: Wallet security, private auctions, collaborative analytics

**3. Homomorphic Encryption**:

- Computation on encrypted data without decryption
- Examples: Fully Homomorphic Encryption (FHE)
- Use Cases: Private smart contracts, confidential DeFi

**4. Trusted Execution Environments (TEE)**:

- Hardware-isolated computation environments
- Examples: Intel SGX, ARM TrustZone
- Use Cases: Confidential smart contracts (Secret Network)

**5. Mixing/Tumbling Services**:

- Obfuscate transaction graph linkages
- Examples: Tornado Cash, CoinJoin
- Regulatory Concerns: AML/CTF compliance

**6. Stealth Addresses**:

- One-time addresses preventing transaction linkage
- Examples: Monero, Samourai Wallet
- Use Cases: Private payments

**GDPR Relevance**: PETs demonstrate "privacy by design" (Article 25) and help satisfy data minimization principle (Article 5(1)(c)).

### Smart Contract

**Basic Definition**: Self-executing code deployed on a blockchain that automatically processes transactions according to predefined rules without human intervention.

**Extended Definition**: A computer program that:

- **Deployment**: Uploaded to blockchain at specific address
- **Immutability**: Code cannot be changed after deployment (unless using proxy patterns)
- **Determinism**: Same inputs always produce same outputs
- **Transparency**: Source code often publicly verified and auditable
- **Automation**: Executes without requiring trusted intermediary
- **State Management**: Maintains persistent storage on blockchain

**Common Languages**:

- **Solidity**: Ethereum, BSC, Polygon, Arbitrum
- **Vyth**: Ethereum (Python-like syntax)
- **Rust**: Solana, NEAR, Polkadot
- **Move**: Aptos, Sui

**GDPR Considerations**:

- **Data Minimization**: Design contracts to store minimal personal data
- **Access Controls**: Implement role-based permissions for sensitive functions
- **Emergency Controls**: Pausable pattern for privacy incidents
- **Event Emissions**: Minimize personal data in emitted events
- **Upgradeability**: Proxy patterns allow privacy fixes without redeployment
- **Data Subject Rights**: Implement interfaces for access, rectification, portability

**Privacy Design Patterns**:

1. Off-chain data with on-chain hash commitment
2. Encrypted on-chain storage with off-chain key management
3. Zero-knowledge proofs for private verification
4. Minimal event emissions (identifiers only)
5. Access control for data retrieval functions

### Stablecoin

**Basic Definition**: A cryptocurrency designed to maintain stable value relative to a reference asset (typically fiat currency).

**Extended Definition**: Digital assets pegged to stable value through:

**1. Fiat-Collateralized**:

- Backed 1:1 by fiat currency in bank accounts
- Examples: USDT (Tether), USDC (Circle), BUSD (Binance)
- Audits verify reserve adequacy
- Issuer acts as Data Controller for KYC/AML

**2. Crypto-Collateralized**:

- Over-collateralized by other cryptocurrencies
- Examples: DAI (MakerDAO), sUSD (Synthetix)
- Algorithmic liquidation maintains peg
- DAO governance may complicate controller identification

**3. Algorithmic**:

- Use supply expansion/contraction to maintain peg
- Examples: FRAX (partially collateralized), Ampleforth (rebasing)
- Higher risk of de-pegging
- Complex controller identification

**MiCA Compliance**: Stablecoins face enhanced regulatory requirements under EU Markets in Crypto-Assets Regulation, including:

- Authorization requirements for issuers
- Reserve asset composition rules
- Redemption rights for holders
- Governance requirements

**GDPR Implications**:

- KYC data collected by stablecoin issuers
- Transaction monitoring for AML
- Wallet address linkage to identities
- Cross-border data transfers (reserve banks, payment processors)

### Wallet Address

**Basic Definition**: A cryptographic public key or derived address used to identify blockchain accounts and receive transactions.

**Extended Definition**: An alphanumeric identifier derived from cryptographic public key:

**Technical Structure**:

- **Bitcoin**: Base58 encoding (26-35 characters, starts with 1, 3, or bc1)
- **Ethereum**: Hexadecimal (42 characters, starts with 0x)
- **Derivation**: Public key → Hash function → Checksum → Encoding

**Key Characteristics**:

- Generated from private key via elliptic curve cryptography
- Public and shareable (analogous to bank account number)
- Controls blockchain assets when paired with private key
- Pseudonymous but potentially linkable to identity

**Personal Data Assessment**:

**EDPB Position** (Opinion 5/2019): Wallet addresses can constitute personal data when:

1. **Direct Linkage**: Address explicitly linked to identity via:
   - Exchange KYC records
   - Public registry (e.g., ENS domains: vitalik.eth)
   - Social media disclosure
   - Business card or invoice

2. **Indirect Linkage**: Address can be linked through:
   - Transaction graph analysis
   - IP address correlation during transaction broadcast
   - Clustering heuristics (common ownership patterns)
   - Behavioral fingerprinting

**Use Cases Affecting Privacy**:

- **Public**: Donation addresses, business payment addresses
- **Pseudonymous**: Anonymous trading, DeFi participation
- **Private**: Mixing services, Monero stealth addresses

### Zero-Knowledge Proof (ZKP)

**Basic Definition**: A cryptographic method enabling one party to prove to another that a statement is true without revealing any information beyond the validity of the statement.

**Extended Definition**: A protocol where:

- **Prover**: Demonstrates knowledge of information (e.g., secret, computation result)
- **Verifier**: Confirms proof validity without learning the information
- **Properties**:
  - **Completeness**: Valid proofs always convince verifier
  - **Soundness**: Invalid proofs cannot convince verifier (except with negligible probability)
  - **Zero-Knowledge**: Verifier learns nothing beyond statement validity

**Types**:

**1. zk-SNARKs** (Zero-Knowledge Succinct Non-Interactive Arguments of Knowledge):

- Very small proof size (~200 bytes)
- Fast verification (~10ms)
- Requires trusted setup ceremony
- Examples: Zcash, Tornado Cash, zkSync

**2. zk-STARKs** (Zero-Knowledge Scalable Transparent Arguments of Knowledge):

- No trusted setup required
- Quantum-resistant
- Larger proof size (~100KB)
- Examples: StarkNet, Polygon Miden

**3. Bulletproofs**:

- No trusted setup
- Moderate proof size
- Range proofs (e.g., prove balance > $100 without revealing exact amount)
- Examples: Monero, Grin

**GDPR Use Cases**:

- **Private KYC**: Prove age > 18 without revealing birthdate
- **Compliance Proofs**: Prove GDPR compliance without exposing personal data
- **Private Transactions**: Zcash shielded transactions
- **Selective Disclosure**: Reveal specific attributes without full identity
- **Audit Trails**: Prove data deletion without revealing deleted data

**Privacy Benefits**:

- Minimize data disclosure (Article 5(1)(c) - data minimization)
- Enable privacy-preserving compliance verification
- Reduce reliance on trusted third parties
- Support data subject rights without revealing data

---

## GDPR-Specific Terms

### Data Controller

**Basic Definition**: As defined in GDPR Article 4(7), the natural or legal person which determines the purposes and means of the processing of personal data.

**Extended Definition in Blockchain Context**:

The entity that decides:

- **Purpose**: Why is personal data processed? (e.g., KYC verification, service provision)
- **Means**: How is it processed? (storage location, security measures, retention period)

**Blockchain Controller Identification Challenges**:

**Scenario 1: Centralized Exchange**

- ✅ **Clear Controller**: The exchange company determines KYC procedures, data storage, retention
- Example: Coinbase controls customer account data

**Scenario 2: DeFi Protocol with DAO**

- ⚠️ **Ambiguous Controller**: Who determines processing means?
  - Smart contract developer?
  - DAO token holders (collective controller)?
  - Front-end interface operator?
  - Individual users?
- EDPB guidance: May constitute "joint controllers" (Article 26)

**Scenario 3: Public Blockchain (e.g., Bitcoin, Ethereum)**

- ❌ **No Identifiable Controller**: Fully decentralized network
- Miners/validators process transactions but don't determine purposes
- EDPB: May fall outside GDPR scope for fully decentralized processing

**Controller Obligations**:

- Implement appropriate technical and organizational measures (Article 32)
- Maintain records of processing activities (Article 30)
- Conduct Data Protection Impact Assessments when necessary (Article 35)
- Designate Data Protection Officer if required (Article 37)
- Ensure data processor compliance via contracts (Article 28)
- Respond to data subject rights requests (Articles 15-22)

### Data Processor

**Basic Definition**: As defined in GDPR Article 4(8), a natural or legal person which processes personal data on behalf of the controller.

**Extended Definition in Blockchain Context**:

**Typical Blockchain Processors**:

1. **KYC Service Providers**: Perform identity verification on behalf of exchanges
   - Example: Jumio, Onfido, Chainalysis KYT
2. **Blockchain Infrastructure Providers**: Operate nodes, APIs, indexing services
   - Example: Infura, Alchemy, The Graph
3. **Wallet Custody Services**: Hold private keys for institutional clients
   - Example: BitGo, Fireblocks, Anchorage
4. **Analytics Firms**: Analyze blockchain data for compliance/fraud detection
   - Example: Chainalysis, Elliptic, CipherTrace
5. **Cloud Service Providers**: Host databases, applications, backups
   - Example: AWS, Google Cloud, Azure

**Processor Obligations** (Article 28):

- Process data only on documented instructions from controller
- Ensure confidentiality of persons processing data
- Implement appropriate technical and organizational security measures
- Engage sub-processors only with controller's authorization
- Assist controller in responding to data subject rights requests
- Delete or return all personal data after service termination
- Make available information necessary to demonstrate compliance

**Article 28 Data Processing Agreement (DPA) Requirements**:

- Subject matter, duration, nature, and purpose of processing
- Type of personal data and categories of data subjects
- Controller and processor obligations
- Security measures
- Sub-processor provisions
- Data subject rights assistance
- Audit rights
- Liability and indemnification

### Data Subject

**Basic Definition**: As defined in GDPR Article 4(1), an identified or identifiable natural person.

**Extended Definition**: A living individual who can be identified directly or indirectly by reference to:

- Name, identification number, location data
- Online identifier (IP address, cookie ID, device ID)
- Physical, physiological, genetic, mental, economic, cultural, or social identity factors

**Blockchain-Specific Data Subjects**:

1. **Exchange Customers**: Individuals with KYC-verified accounts
2. **Wallet Holders**: Users whose addresses are linkable to identity
3. **NFT Creators/Collectors**: Artists and buyers with traceable on-chain activity
4. **DAO Participants**: Token holders whose governance votes are public
5. **DeFi Users**: Individuals whose transactions can be de-anonymized

**Data Subject Rights** (Articles 15-22):

**Article 15: Right of Access**

- Obtain confirmation of personal data processing
- Access copy of personal data
- Receive supplementary information (purposes, categories, recipients, retention)

**Article 16: Right to Rectification**

- Correct inaccurate personal data
- Complete incomplete personal data

**Article 17: Right to Erasure ("Right to be Forgotten")**

- Request deletion when:
  - Data no longer necessary for purposes
  - Consent withdrawn and no other legal basis
  - Data processed unlawfully
  - Legal obligation requires deletion
- **Blockchain Challenge**: Direct deletion technically infeasible for on-chain data

**Article 18: Right to Restriction of Processing**

- Restrict processing while accuracy is verified
- Keep data but cease processing

**Article 20: Right to Data Portability**

- Receive personal data in structured, commonly used, machine-readable format
- Transmit data to another controller

**Article 21: Right to Object**

- Object to processing based on legitimate interests
- Absolute right to object to direct marketing

**Article 22: Automated Decision-Making**

- Not be subject to decisions based solely on automated processing with legal/significant effects
- **Blockchain Example**: Smart contract-based credit scoring or access denial

---

## Compliance & Regulatory Terms

### Data Protection Impact Assessment (DPIA)

**Definition**: A systematic process to evaluate privacy risks and identify mitigation measures, required under GDPR Article 35 for high-risk processing.

**When Required** (Article 35(3)):

1. Systematic and extensive profiling with significant effects
2. Large-scale processing of special category data (health, biometric)
3. Systematic monitoring of publicly accessible areas on a large scale

**Blockchain Scenarios Requiring DPIA**:

- Deploying smart contracts processing personal data
- Launching NFT platforms with user-generated content
- Implementing on-chain identity verification
- Using blockchain analytics for behavioral profiling
- Processing biometric data for wallet authentication

**DPIA Contents** (Article 35(7)):

1. Description of processing operations and purposes
2. Assessment of necessity and proportionality
3. Assessment of risks to data subject rights and freedoms
4. Mitigation measures to address risks
5. Safeguards, security measures, mechanisms to ensure protection

**Appendix E provides detailed Smart Contract DPIA template**

### Data Processing Agreement (DPA)

**Definition**: A legally binding contract between data controller and data processor stipulating processing terms, required by GDPR Article 28.

**Mandatory Clauses** (Article 28(3)):

1. Subject matter, duration, nature, purpose of processing
2. Types of personal data, categories of data subjects
3. Controller obligations and rights
4. Processor obligations (confidentiality, security, assistance)
5. Sub-processor authorization and requirements
6. Data subject rights assistance procedures
7. Audit and inspection rights
8. Data deletion or return upon contract termination
9. Liability, indemnification, and dispute resolution

**Blockchain-Specific DPA Considerations**:

- KYC service provider agreements
- Blockchain infrastructure API providers (Infura, Alchemy)
- Analytics firm contracts (Chainalysis)
- Cloud storage for off-chain data
- Wallet custody services

### Transfer Impact Assessment (TIA)

**Definition**: An assessment required under Schrems II (CJEU C-311/18) to evaluate risks when transferring personal data outside the European Economic Area (EEA).

**Purpose**: Determine if Standard Contractual Clauses (SCCs) alone provide adequate protection or if supplementary measures are necessary.

**Assessment Factors**:

1. **Legal Environment**: Laws granting government access to personal data in destination country
2. **Practical Experience**: Prior government access requests or surveillance incidents
3. **Publicly Available Information**: Country human rights records, surveillance programs
4. **Contractual Safeguards**: Transferee obligations, audit rights, breach notification
5. **Technical Measures**: Encryption, pseudonymization, access controls

**Blockchain TIA Triggers**:

- Global node distribution (data replicated worldwide)
- Offshore development teams accessing production data
- Cross-border customer support operations
- Cloud providers with non-EU data centers
- International blockchain analytics services

**Supplementary Measures**:

- End-to-end encryption with EU-held keys
- Pseudonymization before transfer
- Multi-party computation (MPC)
- Contractual restrictions on government data access
- Transparency reports on government requests

**Appendix G provides step-by-step TIA methodology**

### Monitoring Body

**Definition**: An accredited entity under GDPR Article 41 that monitors compliance with an approved Code of Conduct.

**Article 41 Requirements**:

- Accredited by supervisory authority (e.g., CNIL)
- Demonstrates appropriate expertise in subject matter (blockchain + GDPR)
- Established procedures for handling complaints
- Independent from code members
- Sufficient resources for monitoring activities
- Transparent and publicly available procedures

**Monitoring Body Functions**:

1. **Compliance Monitoring**: Regular audits of code adherents
2. **Complaint Handling**: Investigate data subject complaints against signatories
3. **Enforcement**: Power to suspend or exclude non-compliant members
4. **Reporting**: Annual reports to supervisory authority and EDPB
5. **Guidance**: Provide interpretation and implementation support
6. **Certification**: Issue compliance certificates to adherents

**Blockchain Code Monitoring Body Responsibilities**:

- Audit crypto-shredding implementations annually
- Verify smart contract privacy design patterns
- Review on-chain/off-chain data architecture
- Validate Data Protection Impact Assessments
- Assess wallet address pseudonymization measures
- Monitor data subject rights fulfillment

**Appendix H provides monitoring body selection criteria**

---

## Version Control

| Version | Date         | Changes                              | Author        |
| ------- | ------------ | ------------------------------------ | ------------- |
| 1.0     | January 2026 | Initial glossary for CNIL submission | Halogate Team |

---

**Document Status**: Ready for CNIL Submission
**Next Review**: January 2027
**Contact**: coc@halogate.io
