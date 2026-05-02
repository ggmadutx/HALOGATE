import { logger } from "../logger";
import { burnInTelemetryService } from "./burnInTelemetryService";
import { forensicLedgerService } from "./forensicLedgerService";

/**
 * Supported Jurisdictions and Frameworks
 */
export type Jurisdiction =
  | "NG_NDPA_2023" // Nigeria Data Protection Act
  | "EU_MICA_2023" // EU Markets in Crypto-Assets
  | "US_OCC_1176" // US OCC Digital Custody
  | "FATF_REC_15" // FATF Travel Rule (Global Overlay)
  | "EU_US_DPF" // EU-US Data Privacy Framework
  | "UK_GDPR_DPA18" // UK Post-Brexit Data Protection
  | "GH_ACT_843" // Ghana Data Protection
  | "SA_POPIA" // South Africa POPIA
  | "SG_MAS_PSA_2019" // Singapore Payment Services Act
  | "HK_SFC_VASP" // Hong Kong SFC VASP Licensing
  | "KE_DPA_2019" // Kenya Data Protection Act
  | "CH_FINMA_DABA" // Switzerland FINMA Digital Asset Guidance
  | "BM_DABA_2018" // Bermuda Digital Asset Business Act
  | "EU_AI_ACT" // EU AI Act
  | "NIST_AI_RMF" // NIST AI Risk Management
  | "CA_CCPA_2018" // California Consumer Privacy Act
  | "MU_DPA_2017" // Mauritius Data Protection Act
  | "AE_VARA_2023" // Dubai Virtual Assets Regulatory Authority
  | "EG_DPL_151_2020" // Egypt Data Protection Law
  | "BR_LGPD_2018" // Brazil LGPD
  | "RW_DPA_2021"; // Rwanda Data Protection Law

/**
 * Proof Types supported by Halogate
 */
export type ProofType =
  | "MERKLE_INTEGRITY"
  | "FIPS_140_3_CUSTODY"
  | "ZK_ADEQUACY"
  | "BITCOIN_ANCHOR"
  | "SOVEREIGN_VPC_PIN"
  | "GRIOT_REASONING_TRACE"
  | "MULTI_SIG_QUORUM";

export interface RegulatoryArticle {
  id: string;
  title: string;
  description: string;
  proofRequirement: ProofType[];
  collisionRisk?: string;
}

export interface JurisdictionalManifest {
  id: Jurisdiction;
  name: string;
  region: "Africa" | "EU" | "US" | "Global" | "UK";
  articles: RegulatoryArticle[];
}

/**
 * Taxonomy Service
 *
 * Formalizes the Africa-US-EU jurisdictional mesh (The 'Wedge').
 * Provides a strictly-typed reasoning manifest for regulatory collisions.
 */
export class TaxonomyService {
  private static manifest: Record<Jurisdiction, JurisdictionalManifest> = {
    NG_NDPA_2023: {
      id: "NG_NDPA_2023",
      name: "Nigeria Data Protection Act 2023",
      region: "Africa",
      articles: [
        {
          id: "NDPA_SEC_24",
          title: "Basis for Processing",
          description: "Requires lawful basis and specific consent for sensitive personal data.",
          proofRequirement: ["ZK_ADEQUACY", "MERKLE_INTEGRITY"],
        },
        {
          id: "NDPA_SEC_41",
          title: "Cross-border Transfers",
          description: "Prohibits transfers without adequacy or 'Sovereign' safeguards.",
          proofRequirement: ["SOVEREIGN_VPC_PIN", "ZK_ADEQUACY"],
          collisionRisk: "High collision with US Cloud Act and EU localization.",
        },
      ],
    },
    EU_MICA_2023: {
      id: "EU_MICA_2023",
      name: "EU Markets in Crypto-Assets (MiCA)",
      region: "EU",
      articles: [
        {
          id: "MICA_ART_59",
          title: "CASP Authorization",
          description: "Requires EU legal entity and strict operational resilience.",
          proofRequirement: ["MULTI_SIG_QUORUM", "GRIOT_REASONING_TRACE"],
        },
        {
          id: "MICA_ART_72",
          title: "Custody Standards",
          description: "Safeguarding of clients' crypto-assets and funds.",
          proofRequirement: ["FIPS_140_3_CUSTODY", "BITCOIN_ANCHOR"],
          collisionRisk: "Must be mapped to US OCC for transatlantic custody bridges.",
        },
      ],
    },
    US_OCC_1176: {
      id: "US_OCC_1176",
      name: "US OCC Interpretive Letter 1176",
      region: "US",
      articles: [
        {
          id: "OCC_CUSTODY",
          title: "National Bank Custody",
          description: "Authority for national banks to provide crypto custody.",
          proofRequirement: ["FIPS_140_3_CUSTODY", "MERKLE_INTEGRITY"],
        },
      ],
    },
    FATF_REC_15: {
      id: "FATF_REC_15",
      name: "FATF Recommendation 15 (Travel Rule)",
      region: "Global",
      articles: [
        {
          id: "FATF_TRAVEL_RULE",
          title: "VASP Information Exchange",
          description: "Mandatory beneficiary and originator data exchange for VASPs.",
          proofRequirement: ["ZK_ADEQUACY", "MULTI_SIG_QUORUM", "MERKLE_INTEGRITY"],
        },
      ],
    },
    EU_US_DPF: {
      id: "EU_US_DPF",
      name: "EU-US Data Privacy Framework",
      region: "Global",
      articles: [
        {
          id: "DPF_TRANSATLANTIC",
          title: "Data Privacy Bridge",
          description: "Self-certification mechanism for US organizations to receive EU data.",
          proofRequirement: ["ZK_ADEQUACY", "GRIOT_REASONING_TRACE"],
          collisionRisk: "Subject to periodic legal challenges (Schrems III).",
        },
      ],
    },
    UK_GDPR_DPA18: {
      id: "UK_GDPR_DPA18",
      name: "UK Data Protection Act 2018",
      region: "UK",
      articles: [
        {
          id: "UK_GDPR_ART_44",
          title: "International Transfers",
          description: "Post-Brexit adequacy requirements for UK data subjects.",
          proofRequirement: ["ZK_ADEQUACY", "SOVEREIGN_VPC_PIN"],
        },
      ],
    },
    GH_ACT_843: {
      id: "GH_ACT_843",
      name: "Ghana Data Protection Act 2012",
      region: "Africa",
      articles: [
        {
          id: "GH_SEC_20",
          title: "Data Processing Principles",
          description: "Fairness, lawfulness and transparency in the Ghanaian context.",
          proofRequirement: ["MERKLE_INTEGRITY"],
        },
      ],
    },
    SA_POPIA: {
      id: "SA_POPIA",
      name: "South Africa POPIA 2013",
      region: "Africa",
      articles: [
        {
          id: "POPIA_SEC_19",
          title: "Security Safeguards",
          description: "Duty to protect personal information with appropriate measures.",
          proofRequirement: ["FIPS_140_3_CUSTODY", "ZK_ADEQUACY"],
        },
      ],
    },
    KE_DPA_2019: {
      id: "KE_DPA_2019",
      name: "Kenya Data Protection Act 2019",
      region: "Africa",
      articles: [
        {
          id: "KE_DPA_SEC_25",
          title: "Principles of Data Protection",
          description: "Requires processing for a specific purpose and data minimization.",
          proofRequirement: ["ZK_ADEQUACY", "MERKLE_INTEGRITY"],
        },
        {
          id: "KE_DPA_SEC_48",
          title: "Transfer of Personal Data outside Kenya",
          description: "Prohibits transfers unless the recipient is in an adequate jurisdiction.",
          proofRequirement: ["SOVEREIGN_VPC_PIN", "ZK_ADEQUACY"],
          collisionRisk: "Often conflicts with global cloud-native SaaS models.",
        },
      ],
    },
    CH_FINMA_DABA: {
      id: "CH_FINMA_DABA",
      name: "Switzerland FINMA Digital Asset Guidance",
      region: "Global",
      articles: [
        {
          id: "CH_FINMA_AML",
          title: "AML for Digital Assets",
          description: "Strict requirements for the custody and transfer of payment tokens.",
          proofRequirement: ["FIPS_140_3_CUSTODY", "MULTI_SIG_QUORUM"],
        },
      ],
    },
    BM_DABA_2018: {
      id: "BM_DABA_2018",
      name: "Bermuda Digital Asset Business Act 2018",
      region: "Global",
      articles: [
        {
          id: "BM_DABA_LICENSING",
          title: "Digital Asset Business Licensing",
          description: "Comprehensive framework for regulated crypto entities in Bermuda.",
          proofRequirement: ["FIPS_140_3_CUSTODY", "BITCOIN_ANCHOR", "MERKLE_INTEGRITY"],
        },
      ],
    },
    SG_MAS_PSA_2019: {
      id: "SG_MAS_PSA_2019",
      name: "Singapore Payment Services Act 2019",
      region: "Global",
      articles: [
        {
          id: "MAS_PS_ACT",
          title: "Payment Services Regulation",
          description: "Framework for payment systems and digital payment tokens in Singapore.",
          proofRequirement: ["MULTI_SIG_QUORUM", "MERKLE_INTEGRITY"],
        },
      ],
    },
    HK_SFC_VASP: {
      id: "HK_SFC_VASP",
      name: "Hong Kong SFC VASP Licensing",
      region: "Global",
      articles: [
        {
          id: "SFC_AML_CTF",
          title: "AML-CTF Anti-Money Laundering",
          description: "Strict requirements for licensed virtual asset service providers in HK.",
          proofRequirement: ["ZK_ADEQUACY", "FIPS_140_3_CUSTODY"],
        },
      ],
    },
    EU_AI_ACT: {
      id: "EU_AI_ACT",
      name: "EU AI Act",
      region: "EU",
      articles: [
        {
          id: "AI_ACT_HIGH_RISK",
          title: "High-Risk AI Systems",
          description: "Strict governance requirements for AI in critical infrastructure.",
          proofRequirement: ["GRIOT_REASONING_TRACE", "MERKLE_INTEGRITY"],
        },
      ],
    },
    NIST_AI_RMF: {
      id: "NIST_AI_RMF",
      name: "NIST AI Risk Management Framework",
      region: "US",
      articles: [
        {
          id: "NIST_GOVERNANCE",
          title: "AI Governance Model",
          description: "Framework for managing risks of generative and autonomous AI.",
          proofRequirement: ["GRIOT_REASONING_TRACE", "MULTI_SIG_QUORUM"],
        },
      ],
    },
    CA_CCPA_2018: {
      id: "CA_CCPA_2018",
      name: "California Consumer Privacy Act (CCPA/CPRA)",
      region: "US",
      articles: [
        {
          id: "CCPA_SEC_1798_100",
          title: "General Duties of Businesses",
          description:
            "Requires transparency, purpose limitation and minimization for CA residents.",
          proofRequirement: ["ZK_ADEQUACY", "SOVEREIGN_VPC_PIN"],
          collisionRisk: "High collision with federal US Cloud Act and EU-US DPF.",
        },
      ],
    },
    MU_DPA_2017: {
      id: "MU_DPA_2017",
      name: "Mauritius Data Protection Act 2017",
      region: "Africa",
      articles: [
        {
          id: "MU_DPA_CROSS_BORDER",
          title: "Transfer of Personal Data",
          description: "Strict requirements for data transfers outside Mauritius.",
          proofRequirement: ["ZK_ADEQUACY", "MERKLE_INTEGRITY"],
        },
      ],
    },
    AE_VARA_2023: {
      id: "AE_VARA_2023",
      name: "Dubai Virtual Assets Regulatory Authority (VARA)",
      region: "Global",
      articles: [
        {
          id: "VARA_CUSTODY_RULE",
          title: "Virtual Asset Custody Services",
          description: "Strict standards for technical and operational resilience of custody.",
          proofRequirement: ["FIPS_140_3_CUSTODY", "MULTI_SIG_QUORUM", "BITCOIN_ANCHOR"],
        },
      ],
    },
    EG_DPL_151_2020: {
      id: "EG_DPL_151_2020",
      name: "Egypt Data Protection Law 151/2020",
      region: "Africa",
      articles: [
        {
          id: "EG_DPL_SEC_14",
          title: "Cross-border Transfer",
          description: "Requires prior authorization from the Egyptian DPA for transfers.",
          proofRequirement: ["SOVEREIGN_VPC_PIN", "GRIOT_REASONING_TRACE"],
          collisionRisk: "Conflicts with real-time global liquidity in crypto/web3.",
        },
      ],
    },
    BR_LGPD_2018: {
      id: "BR_LGPD_2018",
      name: "Brazil Lei Geral de Proteção de Dados (LGPD)",
      region: "Global",
      articles: [
        {
          id: "BR_LGPD_ART_33",
          title: "International Data Transfer",
          description: "Requirements for legal basis and adequate protection for exports.",
          proofRequirement: ["ZK_ADEQUACY", "MERKLE_INTEGRITY"],
        },
      ],
    },
    RW_DPA_2021: {
      id: "RW_DPA_2021",
      name: "Rwanda Data Protection Law 2021",
      region: "Africa",
      articles: [
        {
          id: "RW_DPA_PRINCIPLES",
          title: "Processing Principles",
          description: "High standard for fairness, transparency and accuracy.",
          proofRequirement: ["MERKLE_INTEGRITY", "GRIOT_REASONING_TRACE"],
        },
      ],
    },
  };

  /**
   * Get all supported jurisdiction IDs
   */
  public static getJurisdictions(): Jurisdiction[] {
    return Object.keys(this.manifest) as Jurisdiction[];
  }

  /**
   * Get the full manifest for a jurisdiction
   */
  public static getManifest(jurisdiction: Jurisdiction): JurisdictionalManifest {
    return this.manifest[jurisdiction];
  }

  /**
   * Resolve regulatory collisions between jurisdictions
   */
  public static getCollisionResolution(
    jurisdictions: Jurisdiction[],
    orgProfileId: string | number,
  ): {
    resolutions: string[];
    mandatoryProofs: ProofType[];
  } {
    if (!orgProfileId) {
      throw new Error(
        "Multi-tenant isolation violation: orgProfileId is mandatory for TaxonomyService.getCollisionResolution",
      );
    }
    const proofs = new Set<ProofType>();
    const resolutions: string[] = [];

    jurisdictions.forEach((j) => {
      const m = this.manifest[j];
      m.articles.forEach((a) => {
        a.proofRequirement.forEach((p) => proofs.add(p));
        if (a.collisionRisk) {
          resolutions.push(`[${j}] Collision Warning: ${a.collisionRisk}`);
        }
      });
    });

    const resolution = {
      resolutions,
      mandatoryProofs: Array.from(proofs),
    };

    // DARK FORGE TELEMETRY: Log the logic trace for the burn-in audit
    // Fire and forget to avoid blocking main thread logic
    burnInTelemetryService
      .logTaxonomyReasoning({
        orgProfileId,
        jurisdictions,
        resolution: resolutions.length > 0 ? "Collision Detected" : "Unified Mesh",
        metadata: {
          timestamp: new Date().toISOString(),
          resolutionCount: resolutions.length,
          proofCount: proofs.size,
          source: "TaxonomyService",
        },
      })
      .catch((err) => logger.error(`[BURN-IN] Failed to log taxonomy reasoning: ${err}`));

    // FORENSIC LEDGER: Commit immutable block for the audit trail
    forensicLedgerService
      .logAgentDecision(
        "sovereign-mesh-reasoner",
        "TAXONOMY_RESOLUTION",
        {
          jurisdictions,
          resolutionHighlights: resolution.resolutions,
          mandatoryProofs: resolution.mandatoryProofs,
          reasoning: `Resolved mesh for ${jurisdictions.join(", ")}. Collisions: ${resolutions.length}.`,
          metadata: { source: "TaxonomyService", version: "2.0.0" },
        },
        orgProfileId,
      )
      .catch((err) => logger.error(`[FORENSIC] Failed to log taxonomy resolution: ${err}`));

    return resolution;
  }

  /**
   * Get proof requirements for a specific article
   */
  public static getArticleProofs(articleId: string): ProofType[] {
    for (const j in this.manifest) {
      const article = this.manifest[j as Jurisdiction].articles.find((a) => a.id === articleId);
      if (article) return article.proofRequirement;
    }
    return [];
  }

  /**
   * Identify the Sovereign Perimeter requirements
   */
  public static getSovereignMetadata(jurisdictions: Jurisdiction[]): {
    primaryProviderLocation: string;
    requiresSovereignVpc: boolean;
    requiresZkAdequacy: boolean;
  } {
    const requiresVpc = jurisdictions.some((j) =>
      this.manifest[j].articles.some((a) => a.proofRequirement.includes("SOVEREIGN_VPC_PIN")),
    );

    const requiresZk = jurisdictions.some((j) =>
      this.manifest[j].articles.some((a) => a.proofRequirement.includes("ZK_ADEQUACY")),
    );

    // Naive selection logic for now: pick largest region
    const locations = jurisdictions.map((j) => this.manifest[j].region);
    const location = locations.includes("Africa")
      ? "NG_LAGOS_VPC"
      : locations.includes("EU")
        ? "EU_FRANKFURT_VPC"
        : "US_EAST_VPC";

    return {
      primaryProviderLocation: location,
      requiresSovereignVpc: requiresVpc,
      requiresZkAdequacy: requiresZk,
    };
  }
}
