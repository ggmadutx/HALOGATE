import { db } from "../db";
import { eq, desc } from "drizzle-orm";
import {
  codeOfConductDrafts,
  cocSections,
  cocSignatories,
  dpaEngagements,
  stakeholderConsultations,
  monitoringBodyCandidates,
  type CodeOfConductDraft,
  type CocSection,
  type CocSignatory,
  type InsertCodeOfConductDraft,
  type InsertCocSection,
  type InsertCocSignatory,
  type DpaEngagement,
  type InsertDpaEngagement,
  type StakeholderConsultation,
  type InsertStakeholderConsultation,
  type MonitoringBodyCandidate,
  type InsertMonitoringBodyCandidate,
} from "@shared/schema";

const BLOCKCHAIN_COC_SECTIONS = [
  {
    sectionNumber: "1",
    title: "Scope & Applicability",
    content: `This Code of Conduct applies to all blockchain and distributed ledger technology operators within the European Union, including but not limited to:

- Centralized cryptocurrency exchanges (CEX)
- Decentralized finance (DeFi) protocol operators
- Non-fungible token (NFT) marketplace operators
- Decentralized Autonomous Organizations (DAOs)
- Cryptocurrency wallet providers (custodial and non-custodial)
- Blockchain infrastructure providers
- Stablecoin issuers and operators
- Layer 2 scaling solution providers

This Code establishes baseline privacy standards that complement MiCA (Markets in Crypto-Assets) regulation and align with GDPR Articles 40-41.`,
    requirements: [
      {
        id: "scope-1",
        description: "Signatories must clearly document which blockchain activities fall under their operational scope",
        mandatory: true,
        implementationGuidance: "Maintain a registry of all blockchain-related services offered, including chain identifiers and smart contract addresses",
        evidenceRequirements: ["Service catalog", "Blockchain activity register", "Chain address inventory"]
      },
      {
        id: "scope-2",
        description: "Establish data controller/processor relationships for all blockchain operations",
        mandatory: true,
        implementationGuidance: "Map data flows between on-chain and off-chain components, identifying controller responsibilities",
        evidenceRequirements: ["Data flow diagrams", "Controller/processor agreements", "ROPA entries"]
      },
      {
        id: "scope-3",
        description: "Identify jurisdictional applicability for cross-border blockchain operations",
        mandatory: true,
        implementationGuidance: "Document geographic scope of services and applicable DPA jurisdictions",
        evidenceRequirements: ["Jurisdictional analysis", "Lead supervisory authority determination"]
      },
      {
        id: "scope-4",
        description: "Maintain public-facing privacy notice specific to blockchain operations",
        mandatory: true,
        implementationGuidance: "Privacy notice must clearly explain blockchain data immutability, wallet address handling, and data subject rights limitations",
        evidenceRequirements: ["Privacy notice", "User acknowledgment mechanisms", "Notice update logs"]
      },
      {
        id: "scope-5",
        description: "Designate Data Protection Officer or equivalent privacy function with blockchain expertise",
        mandatory: true,
        implementationGuidance: "DPO must have technical understanding of blockchain architecture and GDPR implications",
        evidenceRequirements: ["DPO designation letter", "Qualification documentation", "Training records"]
      },
      {
        id: "scope-6",
        description: "Establish Records of Processing Activities (ROPA) specifically for blockchain operations",
        mandatory: true,
        implementationGuidance: "ROPA must distinguish between on-chain and off-chain processing, controller/processor roles, and cross-border transfers",
        evidenceRequirements: ["ROPA documentation", "Quarterly ROPA reviews", "Update logs"]
      },
      {
        id: "scope-7",
        description: "Implement privacy governance framework with board-level oversight",
        mandatory: true,
        implementationGuidance: "Establish privacy committee or designate executive responsible for Code of Conduct compliance",
        evidenceRequirements: ["Governance charter", "Meeting minutes", "Executive accountability documentation"]
      }
    ],
    orderIndex: 1
  },
  {
    sectionNumber: "2",
    title: "Data Subject Rights in Blockchain Context",
    content: `Blockchain immutability presents unique challenges for GDPR data subject rights. This section establishes standards for implementing these rights within technical constraints.

**Right of Access (Article 15)**
Signatories must provide data subjects with comprehensive access to both on-chain and off-chain personal data, including transaction histories, wallet associations, and behavioral profiles.

**Right to Rectification (Article 16)**
While on-chain data cannot be modified, signatories must implement corrective mechanisms through off-chain annotations, supplementary records, and transparent disclosure of data inaccuracies.

**Right to Erasure (Article 17)**
Signatories must implement crypto-shredding for off-chain data and maintain clear documentation of technical limitations for on-chain data erasure.

**Right to Portability (Article 20)**
Blockchain data must be exportable in machine-readable formats, including full transaction histories and associated metadata.`,
    requirements: [
      {
        id: "dsr-1",
        description: "Implement unified DSAR portal covering both on-chain and off-chain data",
        mandatory: true,
        implementationGuidance: "Portal must support wallet address-based identity verification and provide consolidated data exports",
        evidenceRequirements: ["DSAR portal documentation", "Response procedures", "Sample DSAR responses"]
      },
      {
        id: "dsr-2",
        description: "Establish 30-day maximum response time for all blockchain-related DSARs",
        mandatory: true,
        implementationGuidance: "Implement automated tracking and escalation for DSAR deadlines",
        evidenceRequirements: ["DSAR logs with timestamps", "Escalation procedures", "Compliance metrics"]
      },
      {
        id: "dsr-3",
        description: "Provide transparent disclosure of technical limitations affecting rights implementation",
        mandatory: true,
        implementationGuidance: "Create standardized disclosure templates explaining blockchain immutability constraints",
        evidenceRequirements: ["Disclosure templates", "User communications", "Training materials"]
      },
      {
        id: "dsr-4",
        description: "Implement cryptographic key rotation for erasure requests where applicable",
        mandatory: false,
        implementationGuidance: "Where encryption keys control access to personal data, implement key destruction procedures",
        evidenceRequirements: ["Key management procedures", "Destruction certificates", "Audit logs"]
      },
      {
        id: "dsr-5",
        description: "Provide machine-readable data export format for portability requests",
        mandatory: true,
        implementationGuidance: "Export must include both on-chain transaction data and off-chain account data in structured format (JSON, CSV, or XML)",
        evidenceRequirements: ["Export format specifications", "Sample exports", "Portability procedures"]
      },
      {
        id: "dsr-6",
        description: "Implement objection mechanisms for automated decision-making and profiling",
        mandatory: true,
        implementationGuidance: "Allow data subjects to object to wallet address analytics, risk scoring, and automated compliance decisions",
        evidenceRequirements: ["Objection procedures", "Manual review processes", "Decision registers"]
      }
    ],
    orderIndex: 2
  },
  {
    sectionNumber: "3",
    title: "Crypto-Shredding Implementation Standards",
    content: `Crypto-shredding is the approved method for achieving GDPR erasure compliance where direct deletion is technically impossible. This section establishes minimum standards.

**Definition**: Crypto-shredding involves encrypting personal data with keys that can be securely destroyed, rendering the data permanently inaccessible.

**Technical Requirements**:
- AES-256 or equivalent encryption for all personal data
- Hardware Security Module (HSM) or equivalent key storage
- Documented key destruction procedures with cryptographic proof
- Regular key rotation schedules (minimum annual)

**Audit Trail Requirements**:
- Complete chain of custody for encryption keys
- Timestamped destruction certificates
- Third-party verification for high-risk deletions`,
    requirements: [
      {
        id: "crypto-1",
        description: "Implement AES-256 or equivalent encryption for all off-chain personal data linked to blockchain addresses",
        mandatory: true,
        implementationGuidance: "Use envelope encryption with separate data keys and key-encryption keys",
        evidenceRequirements: ["Encryption architecture documentation", "Key hierarchy diagrams", "Algorithm specifications"]
      },
      {
        id: "crypto-2",
        description: "Maintain HSM or equivalent secure key storage with FIPS 140-2 Level 2 or higher certification",
        mandatory: true,
        implementationGuidance: "Cloud HSM services (AWS CloudHSM, Azure Dedicated HSM, Google Cloud HSM) are acceptable",
        evidenceRequirements: ["HSM certification", "Access control policies", "Key access audit logs"]
      },
      {
        id: "crypto-3",
        description: "Generate destruction certificates with cryptographic proof for each erasure request",
        mandatory: true,
        implementationGuidance: "Certificates must include key identifiers, destruction timestamp, and hash of destroyed key material",
        evidenceRequirements: ["Sample destruction certificates", "Certificate generation procedures", "Verification mechanisms"]
      },
      {
        id: "crypto-4",
        description: "Implement maximum 72-hour key destruction timeline upon verified erasure request",
        mandatory: true,
        implementationGuidance: "Automated key destruction workflows are recommended to meet timeline requirements",
        evidenceRequirements: ["Key destruction SLAs", "Automated workflow documentation", "Compliance metrics"]
      },
      {
        id: "crypto-5",
        description: "Maintain separate encryption keys per data subject or data category",
        mandatory: true,
        implementationGuidance: "Key segregation prevents cascading data loss and enables granular erasure",
        evidenceRequirements: ["Key architecture documentation", "Segregation policies", "Key inventory"]
      },
      {
        id: "crypto-6",
        description: "Conduct annual third-party audit of crypto-shredding implementation",
        mandatory: true,
        implementationGuidance: "Audit must verify key management, destruction procedures, and data inaccessibility",
        evidenceRequirements: ["Annual audit reports", "Remediation evidence", "Auditor credentials"]
      },
      {
        id: "crypto-7",
        description: "Implement backup key escrow with multi-party access controls",
        mandatory: false,
        implementationGuidance: "For high-value data, consider split-key escrow requiring multiple parties for recovery",
        evidenceRequirements: ["Escrow procedures", "Access control policies", "Recovery testing logs"]
      }
    ],
    orderIndex: 3
  },
  {
    sectionNumber: "4",
    title: "On-Chain vs Off-Chain Data Handling",
    content: `Clear segregation of on-chain and off-chain personal data is essential for GDPR compliance. This section establishes data handling standards.

**On-Chain Data Classification**:
- Transaction hashes and block references
- Wallet addresses (considered personal data when linkable to natural persons)
- Smart contract event logs
- Token transfer records

**Off-Chain Data Classification**:
- KYC/AML documentation
- Account profiles and contact information
- Behavioral analytics and risk scores
- Customer service records

**Minimization Principle**:
Signatories must minimize on-chain personal data storage. Where on-chain storage is necessary, implement privacy-enhancing technologies such as zero-knowledge proofs, homomorphic encryption, or secure multi-party computation.`,
    requirements: [
      {
        id: "data-1",
        description: "Maintain complete data inventory distinguishing on-chain from off-chain storage",
        mandatory: true,
        implementationGuidance: "Inventory must include data categories, retention periods, legal bases, and deletion mechanisms",
        evidenceRequirements: ["Data inventory", "Classification schema", "Retention schedule"]
      },
      {
        id: "data-2",
        description: "Implement data minimization by default - no personal data on-chain unless technically necessary",
        mandatory: true,
        implementationGuidance: "Conduct necessity assessment before any on-chain personal data storage",
        evidenceRequirements: ["Necessity assessments", "Design documentation", "Privacy by design records"]
      },
      {
        id: "data-3",
        description: "Use privacy-enhancing technologies for any necessary on-chain personal data",
        mandatory: false,
        implementationGuidance: "ZK-proofs, commitment schemes, or encrypted storage with key management",
        evidenceRequirements: ["PET implementation documentation", "Technical specifications", "Security assessments"]
      },
      {
        id: "data-4",
        description: "Implement linkage analysis to identify when pseudonymous wallet addresses become personal data",
        mandatory: true,
        implementationGuidance: "Regular assessment of whether aggregated data enables individual identification",
        evidenceRequirements: ["Linkage analysis procedures", "Assessment results", "Mitigation measures"]
      },
      {
        id: "data-5",
        description: "Establish data retention periods for all on-chain and off-chain data categories",
        mandatory: true,
        implementationGuidance: "Define retention justification based on legal obligations, legitimate interests, and data minimization",
        evidenceRequirements: ["Retention schedule", "Legal basis documentation", "Deletion procedures"]
      },
      {
        id: "data-6",
        description: "Implement data quality controls for blockchain-linked personal data",
        mandatory: true,
        implementationGuidance: "Ensure accuracy of off-chain data linked to immutable on-chain records",
        evidenceRequirements: ["Data quality procedures", "Accuracy verification logs", "Correction mechanisms"]
      }
    ],
    orderIndex: 4
  },
  {
    sectionNumber: "5",
    title: "Wallet Address as Personal Data",
    content: `GDPR applies when wallet addresses can be linked to natural persons. This section establishes standards for wallet address handling.

**Personal Data Determination**:
Wallet addresses constitute personal data when:
- Associated with KYC records
- Linked through behavioral analysis
- Connected via ENS or similar naming services
- Aggregated with other identifying information

**Processing Standards**:
- Apply GDPR protections to all wallet addresses that may be linked to natural persons
- Implement purpose limitation for wallet address processing
- Maintain transparency about wallet address analytics and profiling

**Cross-Chain Considerations**:
Wallet address linkage across multiple chains must be assessed for cumulative identification risk.`,
    requirements: [
      {
        id: "wallet-1",
        description: "Classify all wallet addresses with KYC linkage as personal data by default",
        mandatory: true,
        implementationGuidance: "Maintain classification register for wallet address categories",
        evidenceRequirements: ["Classification register", "KYC linkage documentation", "Processing records"]
      },
      {
        id: "wallet-2",
        description: "Implement purpose limitation for wallet address analytics and sharing",
        mandatory: true,
        implementationGuidance: "Document lawful basis for each wallet address processing activity",
        evidenceRequirements: ["Purpose documentation", "Legal basis assessments", "Sharing agreements"]
      },
      {
        id: "wallet-3",
        description: "Provide transparent disclosure of wallet address profiling activities",
        mandatory: true,
        implementationGuidance: "Include in privacy notices and consent mechanisms",
        evidenceRequirements: ["Privacy notices", "Profiling disclosures", "Opt-out mechanisms"]
      },
      {
        id: "wallet-4",
        description: "Conduct cross-chain linkage risk assessments",
        mandatory: false,
        implementationGuidance: "Assess identification risk from aggregating wallet activity across multiple chains",
        evidenceRequirements: ["Cross-chain risk assessments", "Mitigation strategies", "Monitoring procedures"]
      },
      {
        id: "wallet-5",
        description: "Implement consent mechanisms for wallet address collection and processing",
        mandatory: true,
        implementationGuidance: "Obtain informed consent before linking wallet addresses to identifiable data",
        evidenceRequirements: ["Consent flows", "Consent records", "Withdrawal procedures"]
      },
      {
        id: "wallet-6",
        description: "Establish wallet address anonymization thresholds",
        mandatory: true,
        implementationGuidance: "Define criteria for when wallet addresses must be treated as personal data vs anonymous",
        evidenceRequirements: ["Anonymization policy", "Classification criteria", "Assessment logs"]
      }
    ],
    orderIndex: 5
  },
  {
    sectionNumber: "6",
    title: "Smart Contract Privacy Controls",
    content: `Smart contracts executing automated processing must incorporate privacy controls. This section establishes development and deployment standards.

**Privacy by Design Requirements**:
- Minimize personal data inputs to smart contracts
- Implement access controls for sensitive function calls
- Use events sparingly to avoid unnecessary data disclosure
- Consider upgradeability for privacy enhancements

**Audit Requirements**:
- Pre-deployment privacy impact assessment for all smart contracts processing personal data
- Third-party security and privacy audit for high-risk contracts
- Ongoing monitoring for privacy-relevant incidents

**Remediation Standards**:
Establish procedures for addressing privacy vulnerabilities in deployed contracts, including migration paths and user notification.`,
    requirements: [
      {
        id: "contract-1",
        description: "Conduct DPIA for all smart contracts processing personal data before deployment",
        mandatory: true,
        implementationGuidance: "DPIA must assess necessity, proportionality, and data subject rights implications",
        evidenceRequirements: ["Smart contract DPIAs", "Risk assessments", "Approval records"]
      },
      {
        id: "contract-2",
        description: "Obtain third-party privacy audit for smart contracts with high privacy risk",
        mandatory: true,
        implementationGuidance: "Audits should cover data minimization, access controls, and event logging",
        evidenceRequirements: ["Audit reports", "Remediation evidence", "Re-audit confirmations"]
      },
      {
        id: "contract-3",
        description: "Implement upgrade mechanisms or migration paths for privacy remediation",
        mandatory: false,
        implementationGuidance: "Proxy patterns or modular design enabling privacy enhancements",
        evidenceRequirements: ["Architecture documentation", "Upgrade procedures", "Migration plans"]
      },
      {
        id: "contract-4",
        description: "Document all personal data processing in smart contract specifications",
        mandatory: true,
        implementationGuidance: "Include data types, storage locations, access patterns, and retention",
        evidenceRequirements: ["Contract specifications", "Data flow documentation", "Processing records"]
      },
      {
        id: "contract-5",
        description: "Implement emergency pause or kill-switch mechanisms for high-risk contracts",
        mandatory: true,
        implementationGuidance: "Enable rapid response to privacy incidents in smart contracts processing personal data",
        evidenceRequirements: ["Pause mechanism documentation", "Governance procedures", "Emergency response plans"]
      },
      {
        id: "contract-6",
        description: "Establish incident response procedures for smart contract privacy breaches",
        mandatory: true,
        implementationGuidance: "Define detection, assessment, notification, and remediation procedures for contract-based breaches",
        evidenceRequirements: ["Incident response plan", "Breach notification templates", "Response logs"]
      }
    ],
    orderIndex: 6
  },
  {
    sectionNumber: "7",
    title: "Cross-Border Data Transfers (MiCA Alignment)",
    content: `Blockchain operations frequently involve cross-border data transfers. This section aligns GDPR transfer requirements with MiCA regulatory framework.

**Transfer Mechanism Requirements**:
- Standard Contractual Clauses (SCCs) for third-country transfers
- Transfer Impact Assessments (TIAs) for all non-adequate jurisdictions
- Supplementary measures where TIA identifies residual risk

**MiCA Coordination**:
- Align data transfer governance with MiCA cross-border service provisions
- Coordinate with lead supervisory authority for multi-jurisdiction operations
- Implement consistent data protection across EU and third-country operations

**Node Operator Considerations**:
Decentralized networks with nodes in multiple jurisdictions require transfer mechanism coverage for all data routes.`,
    requirements: [
      {
        id: "transfer-1",
        description: "Implement SCCs or equivalent transfer mechanisms for all third-country data transfers",
        mandatory: true,
        implementationGuidance: "Use 2021 SCCs with appropriate modules for blockchain operations",
        evidenceRequirements: ["Signed SCCs", "Transfer mapping", "Recipient due diligence"]
      },
      {
        id: "transfer-2",
        description: "Conduct Transfer Impact Assessments for all non-adequate jurisdiction transfers",
        mandatory: true,
        implementationGuidance: "TIAs must assess destination country legal framework and surveillance risks",
        evidenceRequirements: ["TIA reports", "Supplementary measures", "Risk assessments"]
      },
      {
        id: "transfer-3",
        description: "Document node operator locations and implement appropriate transfer safeguards",
        mandatory: true,
        implementationGuidance: "For decentralized networks, map data routing and apply transfer mechanisms",
        evidenceRequirements: ["Node location inventory", "Network architecture", "Transfer safeguards"]
      },
      {
        id: "transfer-4",
        description: "Coordinate transfer governance with MiCA cross-border service requirements",
        mandatory: true,
        implementationGuidance: "Ensure GDPR transfers align with MiCA passporting and NCA notifications",
        evidenceRequirements: ["MiCA coordination documentation", "NCA notifications", "Passporting records"]
      },
      {
        id: "transfer-5",
        description: "Implement supplementary measures for high-risk third-country transfers",
        mandatory: true,
        implementationGuidance: "Apply technical measures (encryption, pseudonymization) and organizational measures (access controls, policies)",
        evidenceRequirements: ["Supplementary measures documentation", "TIA outcomes", "Effectiveness reviews"]
      },
      {
        id: "transfer-6",
        description: "Establish transfer monitoring and periodic review procedures",
        mandatory: true,
        implementationGuidance: "Conduct annual reviews of all transfer mechanisms and update TIAs based on legal developments",
        evidenceRequirements: ["Transfer monitoring logs", "Annual review reports", "Update procedures"]
      },
      {
        id: "transfer-7",
        description: "Maintain register of international data transfers",
        mandatory: true,
        implementationGuidance: "Document all cross-border transfers including recipient, mechanism, and safeguards",
        evidenceRequirements: ["Transfer register", "Transfer agreements", "DPA notifications"]
      }
    ],
    orderIndex: 7
  }
];

export const cocService = {
  async createDraft(data: InsertCodeOfConductDraft): Promise<CodeOfConductDraft> {
    const [draft] = await db.insert(codeOfConductDrafts).values(data).returning();
    return draft;
  },

  async getDrafts(): Promise<CodeOfConductDraft[]> {
    return db.select().from(codeOfConductDrafts).orderBy(desc(codeOfConductDrafts.createdAt));
  },

  async getDraftById(id: string): Promise<CodeOfConductDraft | undefined> {
    const [draft] = await db.select().from(codeOfConductDrafts).where(eq(codeOfConductDrafts.id, id));
    return draft;
  },

  async updateDraft(id: string, data: Partial<InsertCodeOfConductDraft>): Promise<CodeOfConductDraft | undefined> {
    // Validate draft exists and is not already submitted
    const draft = await this.getDraftById(id);
    if (!draft) {
      throw new Error("Draft not found");
    }
    if (draft.status === "submitted") {
      throw new Error("Cannot update a submitted draft");
    }

    const [updatedDraft] = await db
      .update(codeOfConductDrafts)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(codeOfConductDrafts.id, id))
      .returning();
    return updatedDraft;
  },

  async submitDraft(id: string, monitoringBody: string): Promise<CodeOfConductDraft | undefined> {
    // Validate draft exists and is not already submitted
    const draft = await this.getDraftById(id);
    if (!draft) {
      throw new Error("Draft not found");
    }
    if (draft.status === "submitted") {
      throw new Error("Draft has already been submitted");
    }

    // Validate required sections exist (minimum 7 sections for blockchain CoC)
    const sections = await this.getSections(id);
    if (sections.length < 7) {
      throw new Error("Draft must have at least 7 sections before submission");
    }

    const [updatedDraft] = await db
      .update(codeOfConductDrafts)
      .set({
        status: "submitted",
        submissionDate: new Date(),
        monitoringBody,
        updatedAt: new Date()
      })
      .where(eq(codeOfConductDrafts.id, id))
      .returning();
    return updatedDraft;
  },

  async deleteDraft(id: string): Promise<boolean> {
    // CRITICAL FIX: Prevent deletion of submitted CoCs (regulatory record preservation)
    const draft = await this.getDraftById(id);
    if (!draft) {
      throw new Error("Draft not found");
    }
    if (draft.status === "submitted") {
      throw new Error("Cannot delete submitted Code of Conduct - regulatory record must be preserved");
    }

    const result = await db.delete(codeOfConductDrafts).where(eq(codeOfConductDrafts.id, id));
    return true;
  },

  async getSections(cocId: string): Promise<CocSection[]> {
    return db.select().from(cocSections).where(eq(cocSections.cocId, cocId)).orderBy(cocSections.orderIndex);
  },

  async createSection(data: InsertCocSection): Promise<CocSection> {
    const [section] = await db.insert(cocSections).values(data).returning();
    return section;
  },

  async updateSection(id: string, data: Partial<InsertCocSection>): Promise<CocSection | undefined> {
    const [section] = await db
      .update(cocSections)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(cocSections.id, id))
      .returning();
    return section;
  },

  async deleteSection(id: string): Promise<boolean> {
    // CRITICAL FIX: Prevent deletion of sections from submitted CoCs
    const [section] = await db.select().from(cocSections)
      .where(eq(cocSections.id, id))
      .limit(1);

    if (!section) {
      throw new Error("Section not found");
    }

    const draft = await this.getDraftById(section.cocId);
    if (draft?.status === "submitted") {
      throw new Error("Cannot delete section from submitted Code of Conduct - regulatory record must be preserved");
    }

    await db.delete(cocSections).where(eq(cocSections.id, id));
    return true;
  },

  async getSignatories(cocId?: string): Promise<CocSignatory[]> {
    if (cocId) {
      return db.select().from(cocSignatories).where(eq(cocSignatories.cocId, cocId)).orderBy(desc(cocSignatories.createdAt));
    }
    return db.select().from(cocSignatories).orderBy(desc(cocSignatories.createdAt));
  },

  async addSignatory(data: InsertCocSignatory): Promise<CocSignatory> {
    const [signatory] = await db.insert(cocSignatories).values(data).returning();
    return signatory;
  },

  async updateSignatory(id: string, data: Partial<InsertCocSignatory>): Promise<CocSignatory | undefined> {
    const [signatory] = await db
      .update(cocSignatories)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(cocSignatories.id, id))
      .returning();
    return signatory;
  },

  async removeSignatory(id: string): Promise<boolean> {
    // CRITICAL FIX: Prevent removal of signatories from submitted CoCs
    const [signatory] = await db.select().from(cocSignatories)
      .where(eq(cocSignatories.id, id))
      .limit(1);

    if (!signatory) {
      throw new Error("Signatory not found");
    }

    const draft = await this.getDraftById(signatory.cocId);
    if (draft?.status === "submitted") {
      throw new Error("Cannot remove signatory from submitted Code of Conduct - audit trail must be preserved");
    }

    await db.delete(cocSignatories).where(eq(cocSignatories.id, id));
    return true;
  },

  async generateBlockchainCoCDraft(): Promise<{ draft: CodeOfConductDraft; sections: CocSection[] }> {
    const [draft] = await db.insert(codeOfConductDrafts).values({
      title: "Blockchain Industry GDPR Code of Conduct v1.0",
      version: "1.0",
      status: "draft",
      content: {
        introduction: `This Code of Conduct establishes industry-specific standards for GDPR compliance in the blockchain and distributed ledger technology sector. Developed under Article 40 of the GDPR, this Code addresses the unique privacy challenges presented by blockchain technology while ensuring robust protection of data subject rights.

The blockchain industry operates at the intersection of technological innovation and regulatory compliance. This Code provides practical guidance for implementing GDPR requirements within the technical constraints of distributed ledger technology, while promoting best practices that exceed minimum regulatory requirements.

Adoption of this Code demonstrates commitment to privacy excellence and provides a framework for consistent regulatory engagement across the European Union.`,
        objectives: [
          "Establish baseline privacy standards for blockchain industry participants",
          "Provide practical guidance for GDPR implementation in distributed systems",
          "Create accountability framework through signatory commitments",
          "Enable consistent supervisory approach across EU jurisdictions",
          "Promote privacy-enhancing technologies in blockchain development",
          "Align with MiCA regulatory requirements for crypto-asset service providers"
        ],
        legalBasis: "This Code of Conduct is established pursuant to Article 40 of the General Data Protection Regulation (EU) 2016/679. It is intended for submission to competent supervisory authorities for approval and subsequent monitoring under Article 41.",
        definitions: {
          "Crypto-Shredding": "The practice of rendering personal data permanently inaccessible by destroying cryptographic keys used to encrypt that data",
          "On-Chain Data": "Data stored directly on a blockchain or distributed ledger, typically immutable once recorded",
          "Off-Chain Data": "Data stored in traditional databases or systems external to the blockchain, linked to on-chain records",
          "Wallet Address": "A cryptographic public key or derived address used to identify blockchain accounts",
          "Smart Contract": "Self-executing code deployed on a blockchain that automatically processes transactions according to predefined rules",
          "DeFi Protocol": "Decentralized finance application enabling financial services without traditional intermediaries",
          "DAO": "Decentralized Autonomous Organization governed by smart contracts and token holder voting"
        }
      },
      frameworkScope: "European Union cryptocurrency exchanges, DeFi protocols, NFT platforms, DAOs, and blockchain infrastructure providers",
      monitoringBody: null,
      leadAuthority: "Irish Data Protection Commission (Lead Supervisory Authority)",
      contactEmail: "coc@halogate.io"
    }).returning();

    const sections: CocSection[] = [];
    for (const sectionData of BLOCKCHAIN_COC_SECTIONS) {
      const [section] = await db.insert(cocSections).values({
        cocId: draft.id,
        ...sectionData
      }).returning();
      sections.push(section);
    }

    return { draft, sections };
  },

  async getDraftWithSections(id: string): Promise<{ draft: CodeOfConductDraft; sections: CocSection[] } | null> {
    const draft = await this.getDraftById(id);
    if (!draft) return null;
    const sections = await this.getSections(id);
    return { draft, sections };
  },

  // DPA Engagement Management
  async getDpaEngagements(cocId?: string): Promise<DpaEngagement[]> {
    if (cocId) {
      return db.select().from(dpaEngagements).where(eq(dpaEngagements.cocId, cocId)).orderBy(desc(dpaEngagements.lastContactDate));
    }
    return db.select().from(dpaEngagements).orderBy(desc(dpaEngagements.lastContactDate));
  },

  async getDpaEngagementById(id: string): Promise<DpaEngagement | undefined> {
    const [engagement] = await db.select().from(dpaEngagements).where(eq(dpaEngagements.id, id));
    return engagement;
  },

  async createDpaEngagement(data: InsertDpaEngagement): Promise<DpaEngagement> {
    const [engagement] = await db.insert(dpaEngagements).values(data).returning();
    return engagement;
  },

  async updateDpaEngagement(id: string, data: Partial<InsertDpaEngagement>): Promise<DpaEngagement | undefined> {
    const [engagement] = await db
      .update(dpaEngagements)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(dpaEngagements.id, id))
      .returning();
    return engagement;
  },

  async deleteDpaEngagement(id: string): Promise<boolean> {
    await db.delete(dpaEngagements).where(eq(dpaEngagements.id, id));
    return true;
  },

  // Stakeholder Consultation Management
  async getStakeholderConsultations(cocId?: string): Promise<StakeholderConsultation[]> {
    if (cocId) {
      return db.select().from(stakeholderConsultations).where(eq(stakeholderConsultations.cocId, cocId)).orderBy(desc(stakeholderConsultations.consultationDate));
    }
    return db.select().from(stakeholderConsultations).orderBy(desc(stakeholderConsultations.consultationDate));
  },

  async createStakeholderConsultation(data: InsertStakeholderConsultation): Promise<StakeholderConsultation> {
    const [consultation] = await db.insert(stakeholderConsultations).values(data).returning();
    return consultation;
  },

  async updateStakeholderConsultation(id: string, data: Partial<InsertStakeholderConsultation>): Promise<StakeholderConsultation | undefined> {
    const [consultation] = await db
      .update(stakeholderConsultations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(stakeholderConsultations.id, id))
      .returning();
    return consultation;
  },

  async deleteStakeholderConsultation(id: string): Promise<boolean> {
    await db.delete(stakeholderConsultations).where(eq(stakeholderConsultations.id, id));
    return true;
  },

  // Monitoring Body Candidate Management
  async getMonitoringBodyCandidates(cocId?: string): Promise<MonitoringBodyCandidate[]> {
    if (cocId) {
      return db.select().from(monitoringBodyCandidates).where(eq(monitoringBodyCandidates.cocId, cocId)).orderBy(desc(monitoringBodyCandidates.evaluationScore));
    }
    return db.select().from(monitoringBodyCandidates).orderBy(desc(monitoringBodyCandidates.evaluationScore));
  },

  async createMonitoringBodyCandidate(data: InsertMonitoringBodyCandidate): Promise<MonitoringBodyCandidate> {
    const [candidate] = await db.insert(monitoringBodyCandidates).values(data).returning();
    return candidate;
  },

  async updateMonitoringBodyCandidate(id: string, data: Partial<InsertMonitoringBodyCandidate>): Promise<MonitoringBodyCandidate | undefined> {
    const [candidate] = await db
      .update(monitoringBodyCandidates)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(monitoringBodyCandidates.id, id))
      .returning();
    return candidate;
  },

  async deleteMonitoringBodyCandidate(id: string): Promise<boolean> {
    await db.delete(monitoringBodyCandidates).where(eq(monitoringBodyCandidates.id, id));
    return true;
  },
};
