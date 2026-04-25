/**
 * NFT Marketplace Compliance RCSA-Enhanced Control Templates
 *
 * This file contains 15 Risk Control Self-Assessment (RCSA) enhanced controls
 * for NFT marketplace regulatory frameworks:
 * - Creator and Seller Verification (4 controls)
 * - Content Moderation and IP Protection (4 controls)
 * - AML/CFT for NFT Transactions (4 controls)
 * - Consumer Protection and Disclosure (3 controls)
 */

import type { RCSAEnhancedControl, RCSARiskScoring, RCSATestProcedure } from "./emerging-rcsa";

function createNFTControl(
  params: Omit<RCSAEnhancedControl, "framework" | "frameworkVersion">,
): RCSAEnhancedControl {
  return {
    ...params,
    framework: "NFT Marketplace Compliance",
    frameworkVersion: "1.0",
  };
}

export const NFT_MARKETPLACE_RCSA_CONTROLS: RCSAEnhancedControl[] = [
  // ============================================================================
  // CREATOR AND SELLER VERIFICATION - 4 Controls
  // ============================================================================

  // 1. Creator Identity Verification
  createNFTControl({
    controlId: "NFT-CREATOR-001",
    category: "CREATOR VERIFICATION",
    subcategory: "Identity Management",
    title: "Creator Identity Verification Program",
    controlStatement: {
      who: "Compliance Team and Platform Operations",
      what: "Implement comprehensive identity verification for all creators minting NFTs on the platform, including KYC/KYB procedures for individuals and entities",
      when: "Prior to enabling minting capabilities and periodically thereafter based on risk tier",
      how: "Through tiered verification process including government ID verification, liveness checks, sanctions screening, and business registration validation for commercial creators",
      evidence: [
        "Creator verification policy and procedures",
        "KYC/KYB completion records with verification timestamps",
        "Identity document storage and retention logs",
        "Sanctions screening results and PEP checks",
        "Verification tier assignment documentation",
        "Periodic re-verification schedules and completions",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "NFT-CREATOR-001-T1",
        description:
          "Review sample of creator onboarding records to verify KYC completion and document retention",
        testType: "inspection",
        sampleSize: "25 creator accounts across verification tiers",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-CREATOR-001-T2",
        description:
          "Reperform sanctions screening on sample of verified creators to confirm accuracy",
        testType: "reperformance",
        sampleSize: "50 randomly selected verified creators",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-CREATOR-001-T3",
        description: "Interview compliance staff on verification procedures and exception handling",
        testType: "inquiry",
        sampleSize: "3 compliance team members",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "MiCA Art. 68 (CASP Requirements)",
      "FATF Recommendation 10 (Customer Due Diligence)",
      "5AMLD Art. 13",
      "FinCEN AML Requirements",
      "EU AI Act Art. 52 (Transparency)",
    ],
    industryRelevance: [
      "nft_marketplace",
      "art_market",
      "gaming",
      "collectibles",
      "digital_assets",
    ],
    priority: "critical",
    implementationGuidance:
      "Implement tiered KYC based on creator volume and value thresholds. Integrate with identity verification providers (Jumio, Onfido). Establish risk-based re-verification cycles. Create escalation paths for high-risk creators including enhanced due diligence.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 2. Seller Wallet Verification
  createNFTControl({
    controlId: "NFT-SELLER-002",
    category: "CREATOR VERIFICATION",
    subcategory: "Wallet Authentication",
    title: "Seller Wallet Ownership Verification",
    controlStatement: {
      who: "Platform Security Team and Compliance Operations",
      what: "Verify ownership and control of cryptocurrency wallets used for NFT sales through cryptographic signature verification and wallet linking procedures",
      when: "At initial wallet connection and upon wallet address changes or additions",
      how: "Through cryptographic message signing, multi-wallet linking controls, and blockchain analytics for wallet risk assessment",
      evidence: [
        "Wallet verification signature logs",
        "Wallet-to-identity mapping records",
        "Blockchain analytics risk reports for connected wallets",
        "Multi-wallet approval documentation",
        "Wallet change audit trail",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "NFT-SELLER-002-T1",
        description:
          "Verify wallet signature validation is enforced for all connected seller wallets",
        testType: "reperformance",
        sampleSize: "30 seller wallet connections",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-SELLER-002-T2",
        description: "Review blockchain analytics reports for high-risk wallet indicators",
        testType: "inspection",
        sampleSize: "All wallets flagged as medium or high risk",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "MiCA Art. 76 (Transfer of Crypto-Assets)",
      "Travel Rule (FATF Recommendation 16)",
      "OFAC Sanctions Compliance",
      "UK FCA Crypto Registration",
    ],
    industryRelevance: [
      "nft_marketplace",
      "art_market",
      "gaming",
      "collectibles",
      "cryptocurrency",
    ],
    priority: "high",
    implementationGuidance:
      "Implement EIP-4361 (Sign-In with Ethereum) or equivalent for wallet verification. Integrate blockchain analytics (Chainalysis, Elliptic) for wallet risk scoring. Establish wallet risk thresholds triggering enhanced review. Maintain immutable audit log of wallet-identity linkages.",
    controlOwner: "Platform Security Lead",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 3. Verified Creator Badge Program
  createNFTControl({
    controlId: "NFT-VERIFY-003",
    category: "CREATOR VERIFICATION",
    subcategory: "Trust Indicators",
    title: "Verified Creator Badge and Trust Indicators",
    controlStatement: {
      who: "Trust and Safety Team and Product Management",
      what: "Administer verified creator badge program with clear eligibility criteria, ongoing compliance monitoring, and badge revocation procedures",
      when: "Upon meeting verification criteria and continuously monitored thereafter",
      how: "Through multi-factor verification scoring, community standing metrics, IP complaint tracking, and automated compliance monitoring",
      evidence: [
        "Verified badge eligibility criteria documentation",
        "Badge award and revocation decision records",
        "Creator compliance score calculations",
        "Badge status change audit logs",
        "Appeal and reinstatement process records",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2,
    },
    testProcedures: [
      {
        procedureId: "NFT-VERIFY-003-T1",
        description: "Review badge award decisions against documented eligibility criteria",
        testType: "inspection",
        sampleSize: "20 recently verified creators",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "NFT-VERIFY-003-T2",
        description: "Verify badge revocation process through sample review of revoked accounts",
        testType: "inspection",
        sampleSize: "All badge revocations in period",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FTC Act Section 5 (Unfair or Deceptive Acts)",
      "EU Consumer Rights Directive",
      "Digital Services Act Art. 26 (Trader Traceability)",
      "California Consumer Legal Remedies Act",
    ],
    industryRelevance: ["nft_marketplace", "art_market", "collectibles", "social_platforms"],
    priority: "medium",
    implementationGuidance:
      "Design clear badge tiers (verified, top creator, etc.) with transparent criteria. Implement automated monitoring for compliance violations. Create appeal process with defined SLAs. Display verification status prominently in marketplace UI.",
    controlOwner: "Trust and Safety Director",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 4. Royalty Rights Verification and Enforcement
  createNFTControl({
    controlId: "NFT-ROYALTY-004",
    category: "CREATOR VERIFICATION",
    subcategory: "Royalty Management",
    title: "Creator Royalty Rights Verification and Enforcement",
    controlStatement: {
      who: "Smart Contract Team and Legal Operations",
      what: "Verify and enforce creator royalty rights through smart contract mechanisms, royalty payment tracking, and dispute resolution procedures",
      when: "At NFT minting, upon secondary sales, and during royalty disputes",
      how: "Through on-chain royalty enforcement via ERC-2981 or marketplace-enforced royalties, payment reconciliation, and royalty dispute management",
      evidence: [
        "Royalty configuration records per collection",
        "Secondary sale royalty payment logs",
        "Royalty payment reconciliation reports",
        "Royalty dispute case files and resolutions",
        "Smart contract royalty parameter audit logs",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "NFT-ROYALTY-004-T1",
        description:
          "Reconcile royalty payments against secondary sale records for sample collections",
        testType: "reperformance",
        sampleSize: "15 high-volume collections",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-ROYALTY-004-T2",
        description: "Review royalty dispute resolutions for procedural compliance and timeliness",
        testType: "inspection",
        sampleSize: "All royalty disputes in period",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "EU Copyright Directive Art. 18 (Transparency Obligation)",
      "Berne Convention for the Protection of Literary and Artistic Works",
      "WIPO Copyright Treaty",
      "California Resale Royalty Act",
    ],
    industryRelevance: ["nft_marketplace", "art_market", "gaming", "music", "collectibles"],
    priority: "high",
    implementationGuidance:
      "Implement ERC-2981 royalty standard or marketplace-level enforcement. Create transparent royalty disclosure in listing UI. Build automated royalty distribution system. Establish clear dispute resolution process with escrow capabilities.",
    controlOwner: "Product Lead - Creator Economy",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // ============================================================================
  // CONTENT MODERATION AND IP PROTECTION - 4 Controls
  // ============================================================================

  // 5. DMCA Compliance Program
  createNFTControl({
    controlId: "NFT-DMCA-005",
    category: "CONTENT MODERATION",
    subcategory: "Copyright Protection",
    title: "DMCA Takedown and Counter-Notice Program",
    controlStatement: {
      who: "Legal Team and Content Moderation Operations",
      what: "Implement comprehensive DMCA compliance program including designated agent registration, takedown processing, counter-notice handling, and repeat infringer policy",
      when: "Upon receipt of takedown notices and continuously for policy enforcement",
      how: "Through designated DMCA agent, standardized takedown workflow, counter-notice procedures, and automated repeat infringer tracking",
      evidence: [
        "DMCA designated agent registration with Copyright Office",
        "DMCA takedown notice log with response times",
        "Counter-notice records and restoration decisions",
        "Repeat infringer strike tracking",
        "Account termination records for repeat infringers",
        "DMCA policy publication on platform",
      ],
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "NFT-DMCA-005-T1",
        description: "Review DMCA takedown processing times against policy SLAs",
        testType: "inspection",
        sampleSize: "All takedown notices in period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "NFT-DMCA-005-T2",
        description: "Verify repeat infringer policy enforcement through account status review",
        testType: "inspection",
        sampleSize: "All accounts with 3+ strikes",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-DMCA-005-T3",
        description: "Confirm DMCA designated agent registration is current with Copyright Office",
        testType: "inspection",
        sampleSize: "Registration record",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "DMCA 17 U.S.C. § 512",
      "EU Copyright Directive Art. 17",
      "Digital Services Act Art. 16 (Notice and Action)",
      "UK Copyright, Designs and Patents Act 1988",
    ],
    industryRelevance: [
      "nft_marketplace",
      "art_market",
      "gaming",
      "collectibles",
      "content_platforms",
    ],
    priority: "critical",
    implementationGuidance:
      "Register designated DMCA agent with Copyright Office. Implement standardized takedown notice form. Create automated workflow for notice processing within 24-48 hours. Build repeat infringer database with automatic strike tracking. Train moderation team on DMCA requirements.",
    controlOwner: "General Counsel",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 6. Counterfeit NFT Detection
  createNFTControl({
    controlId: "NFT-COUNTERFEIT-006",
    category: "CONTENT MODERATION",
    subcategory: "Fraud Prevention",
    title: "Counterfeit and Duplicate NFT Detection System",
    controlStatement: {
      who: "Trust and Safety Team and Machine Learning Engineering",
      what: "Deploy automated systems to detect counterfeit NFTs, unauthorized copies, and fraudulent impersonation of legitimate collections",
      when: "At minting submission, listing creation, and through continuous monitoring",
      how: "Through image fingerprinting, metadata analysis, collection verification, blockchain provenance checking, and ML-based similarity detection",
      evidence: [
        "Counterfeit detection system architecture documentation",
        "Detection algorithm performance metrics (precision/recall)",
        "Flagged and removed counterfeit listing logs",
        "False positive review and appeal records",
        "Collection verification status records",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "NFT-COUNTERFEIT-006-T1",
        description: "Test counterfeit detection system with known counterfeit samples",
        testType: "reperformance",
        sampleSize: "50 known counterfeit NFT submissions",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-COUNTERFEIT-006-T2",
        description: "Review false positive rate through appeal outcome analysis",
        testType: "inspection",
        sampleSize: "All counterfeit appeals in period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FTC Act Section 5 (Deceptive Practices)",
      "Lanham Act 15 U.S.C. § 1125",
      "EU Trademark Regulation",
      "Digital Services Act Art. 14 (Illegal Content)",
    ],
    industryRelevance: ["nft_marketplace", "art_market", "collectibles", "luxury_goods", "gaming"],
    priority: "critical",
    implementationGuidance:
      "Implement perceptual hashing for image similarity detection. Build collection verification workflow with creator attestation. Deploy ML models trained on known counterfeit patterns. Create rapid response team for high-value collection protection.",
    controlOwner: "Trust and Safety Director",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 7. Prohibited Content Screening
  createNFTControl({
    controlId: "NFT-CONTENT-007",
    category: "CONTENT MODERATION",
    subcategory: "Content Policy",
    title: "Prohibited Content Detection and Removal",
    controlStatement: {
      who: "Content Moderation Team and ML Platform Team",
      what: "Screen all NFT content for prohibited material including illegal content, hate speech, explicit content without proper classification, and platform policy violations",
      when: "At content submission and through continuous automated scanning",
      how: "Through automated content classification systems, human review queues, community reporting, and appeal procedures",
      evidence: [
        "Content policy documentation",
        "Automated screening system logs and accuracy metrics",
        "Human moderation queue records and decisions",
        "Content removal and account action logs",
        "Appeal review records",
        "Moderator training completion records",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "NFT-CONTENT-007-T1",
        description: "Test automated content screening with synthetic prohibited content samples",
        testType: "reperformance",
        sampleSize: "100 test samples across content categories",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-CONTENT-007-T2",
        description: "Review human moderation decisions for consistency with content policy",
        testType: "inspection",
        sampleSize: "50 moderation decisions",
        frequency: "monthly",
        automatable: false,
      },
      {
        procedureId: "NFT-CONTENT-007-T3",
        description: "Verify moderator training currency and certification",
        testType: "inspection",
        sampleSize: "All active moderators",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "Digital Services Act Art. 14-16 (Content Moderation)",
      "18 U.S.C. § 2256 (CSAM)",
      "UK Online Safety Act",
      "German NetzDG",
    ],
    industryRelevance: [
      "nft_marketplace",
      "art_market",
      "gaming",
      "social_platforms",
      "collectibles",
    ],
    priority: "critical",
    implementationGuidance:
      "Deploy multi-modal content classification (image, video, text). Implement age-appropriate content gating. Create tiered moderation queue with priority scoring. Establish 24/7 emergency response for severe violations. Partner with NCMEC for CSAM hash matching.",
    controlOwner: "Head of Trust and Safety",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 8. IP Rights Dispute Resolution
  createNFTControl({
    controlId: "NFT-DISPUTE-008",
    category: "CONTENT MODERATION",
    subcategory: "Dispute Resolution",
    title: "Intellectual Property Dispute Resolution Process",
    controlStatement: {
      who: "Legal Operations and Trust and Safety Team",
      what: "Maintain fair and transparent dispute resolution process for IP claims including trademark, copyright, and likeness rights conflicts",
      when: "Upon receipt of IP claims and throughout dispute lifecycle",
      how: "Through standardized claim intake, evidence review procedures, neutral evaluation, and escalation to arbitration where necessary",
      evidence: [
        "IP dispute resolution policy and procedures",
        "Claim intake and case file documentation",
        "Evidence submission and review records",
        "Resolution decisions with rationale",
        "Appeal records and outcomes",
        "Dispute resolution timeline metrics",
      ],
    },
    controlType: "corrective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "NFT-DISPUTE-008-T1",
        description: "Review dispute case files for procedural compliance and evidence standards",
        testType: "inspection",
        sampleSize: "20 closed IP disputes",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "NFT-DISPUTE-008-T2",
        description: "Analyze dispute resolution timelines against policy SLAs",
        testType: "inspection",
        sampleSize: "All disputes closed in period",
        frequency: "monthly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "WIPO Arbitration and Mediation Center Rules",
      "ICANN UDRP",
      "Digital Services Act Art. 21 (Out-of-Court Dispute Resolution)",
      "EU Directive on Representative Actions",
    ],
    industryRelevance: ["nft_marketplace", "art_market", "collectibles", "gaming", "entertainment"],
    priority: "high",
    implementationGuidance:
      "Create online dispute resolution portal with secure evidence upload. Develop decision framework with clear IP ownership criteria. Partner with arbitration provider for complex cases. Implement escrow for disputed sales proceeds.",
    controlOwner: "Legal Operations Manager",
    frequency: "as_needed",
    automationLevel: "manual",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // AML/CFT FOR NFT TRANSACTIONS - 4 Controls
  // ============================================================================

  // 9. High-Value Transaction Monitoring
  createNFTControl({
    controlId: "NFT-AML-009",
    category: "AML/CFT COMPLIANCE",
    subcategory: "Transaction Monitoring",
    title: "High-Value NFT Transaction Monitoring and Reporting",
    controlStatement: {
      who: "AML Compliance Team and Financial Intelligence Unit",
      what: "Monitor NFT transactions exceeding defined thresholds for suspicious activity indicators and file suspicious activity reports (SARs) as required",
      when: "Real-time for transaction screening and within regulatory timeframes for SAR filing",
      how: "Through automated transaction monitoring rules, threshold-based alerts, blockchain analytics integration, and manual investigation procedures",
      evidence: [
        "Transaction monitoring rule documentation",
        "Alert generation and disposition logs",
        "Investigation case files for high-value transactions",
        "SAR filing records and acknowledgments",
        "Transaction monitoring system configuration records",
        "Threshold calibration analysis",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "NFT-AML-009-T1",
        description: "Test transaction monitoring rules with synthetic suspicious transactions",
        testType: "reperformance",
        sampleSize: "50 synthetic suspicious transaction scenarios",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-AML-009-T2",
        description: "Review alert disposition decisions for investigation quality",
        testType: "inspection",
        sampleSize: "30 high-value transaction alerts",
        frequency: "monthly",
        automatable: false,
      },
      {
        procedureId: "NFT-AML-009-T3",
        description: "Verify SAR filing timeliness against regulatory requirements",
        testType: "inspection",
        sampleSize: "All SARs filed in period",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "MiCA Art. 76-77 (Transfer Requirements)",
      "Bank Secrecy Act / FinCEN Requirements",
      "FATF Recommendation 20 (Suspicious Transaction Reporting)",
      "5AMLD/6AMLD",
      "UK Money Laundering Regulations",
    ],
    industryRelevance: [
      "nft_marketplace",
      "art_market",
      "collectibles",
      "cryptocurrency",
      "financial_services",
    ],
    priority: "critical",
    implementationGuidance:
      "Define risk-based thresholds (e.g., $10K+ transactions for enhanced review). Integrate Chainalysis/Elliptic for blockchain analytics. Build case management system for investigations. Establish SAR filing workflow with legal review. Implement CTR-equivalent reporting where required.",
    controlOwner: "Chief AML Officer",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "managed",
  }),

  // 10. Wash Trading Detection
  createNFTControl({
    controlId: "NFT-WASH-010",
    category: "AML/CFT COMPLIANCE",
    subcategory: "Market Integrity",
    title: "Wash Trading and Artificial Volume Detection",
    controlStatement: {
      who: "Market Surveillance Team and Data Analytics",
      what: "Detect and prevent wash trading, artificial volume inflation, and self-dealing patterns that manipulate NFT market prices and activity metrics",
      when: "Real-time transaction analysis and periodic pattern detection sweeps",
      how: "Through network analysis algorithms, wallet clustering, price anomaly detection, and trading pattern recognition",
      evidence: [
        "Wash trading detection methodology documentation",
        "Detection algorithm performance metrics",
        "Flagged wash trading incident logs",
        "Investigation and enforcement action records",
        "Trading data exclusion from public metrics",
        "Account suspension records for wash trading",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 5,
      inherentImpact: 4,
      controlEffectiveness: 3,
      residualLikelihood: 3,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "NFT-WASH-010-T1",
        description: "Test wash trading detection with simulated circular trading patterns",
        testType: "reperformance",
        sampleSize: "25 synthetic wash trading scenarios",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-WASH-010-T2",
        description: "Review enforcement actions taken against confirmed wash trading",
        testType: "inspection",
        sampleSize: "All wash trading cases in period",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "MiCA Art. 91 (Market Abuse Provisions)",
      "Securities Exchange Act Section 9(a)(2)",
      "FTC Act Section 5 (Unfair Practices)",
      "EU Market Abuse Regulation Art. 12",
    ],
    industryRelevance: [
      "nft_marketplace",
      "art_market",
      "collectibles",
      "cryptocurrency",
      "gaming",
    ],
    priority: "high",
    implementationGuidance:
      "Implement graph-based wallet clustering algorithms. Detect circular transaction patterns within time windows. Flag transactions between wallets with common ownership indicators. Exclude identified wash trades from volume metrics. Establish graduated penalties from warnings to permanent bans.",
    controlOwner: "Head of Market Surveillance",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "defined",
  }),

  // 11. Sanctions Screening
  createNFTControl({
    controlId: "NFT-SANCTIONS-011",
    category: "AML/CFT COMPLIANCE",
    subcategory: "Sanctions Compliance",
    title: "OFAC and Global Sanctions Screening Program",
    controlStatement: {
      who: "Compliance Team and Platform Security",
      what: "Screen all users, wallets, and transactions against OFAC SDN list and other global sanctions lists, blocking prohibited parties from platform access",
      when: "At user registration, wallet connection, and for all transactions in real-time",
      how: "Through integrated sanctions screening APIs, wallet address blacklists, IP geolocation blocking, and ongoing monitoring for list updates",
      evidence: [
        "Sanctions screening policy and procedures",
        "Screening system configuration and list sources",
        "Positive match alert logs and disposition",
        "Blocked user and wallet records",
        "Sanctions list update implementation logs",
        "False positive review documentation",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 5,
      controlEffectiveness: 4,
      residualLikelihood: 1,
      residualImpact: 5,
    },
    testProcedures: [
      {
        procedureId: "NFT-SANCTIONS-011-T1",
        description: "Test sanctions screening with known sanctioned entity identifiers",
        testType: "reperformance",
        sampleSize: "25 known sanctioned wallet addresses",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-SANCTIONS-011-T2",
        description: "Verify sanctions list update frequency and implementation timing",
        testType: "inspection",
        sampleSize: "All list updates in period",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "NFT-SANCTIONS-011-T3",
        description: "Review positive match escalation and disposition process",
        testType: "inspection",
        sampleSize: "All positive matches in period",
        frequency: "quarterly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "OFAC Regulations 31 CFR Part 500",
      "EU Council Regulations (Sanctions)",
      "UK Sanctions and Anti-Money Laundering Act 2018",
      "MiCA Art. 68 (CASP Authorization Requirements)",
    ],
    industryRelevance: [
      "nft_marketplace",
      "cryptocurrency",
      "financial_services",
      "art_market",
      "collectibles",
    ],
    priority: "critical",
    implementationGuidance:
      "Integrate OFAC SDN, Consolidated Sanctions lists, and blockchain-specific sanctions addresses (e.g., Tornado Cash). Implement real-time API screening at transaction time. Block sanctioned jurisdiction IPs. Update screening lists within 24 hours of publication. Create escalation path for potential matches.",
    controlOwner: "Chief Compliance Officer",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),

  // 12. Transaction Pattern Analysis
  createNFTControl({
    controlId: "NFT-PATTERN-012",
    category: "AML/CFT COMPLIANCE",
    subcategory: "Behavioral Analytics",
    title: "Suspicious Transaction Pattern Analysis",
    controlStatement: {
      who: "AML Analytics Team and Data Science",
      what: "Analyze NFT transaction patterns to identify potential money laundering typologies including layering through rapid resales, structuring, and unusual pricing patterns",
      when: "Continuously through batch analysis and real-time streaming analytics",
      how: "Through ML-based anomaly detection, typology-based rule engines, network graph analysis, and comparison to known ML patterns",
      evidence: [
        "AML typology library for NFT transactions",
        "Pattern detection model documentation",
        "Anomaly detection alert logs",
        "Pattern-triggered investigation records",
        "Model performance and tuning records",
        "Typology update and enhancement logs",
      ],
    },
    controlType: "detective",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 5,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 4,
    },
    testProcedures: [
      {
        procedureId: "NFT-PATTERN-012-T1",
        description: "Test pattern detection with known ML typology scenarios",
        testType: "reperformance",
        sampleSize: "20 synthetic ML pattern scenarios",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-PATTERN-012-T2",
        description: "Review alert quality and investigation outcomes",
        testType: "inspection",
        sampleSize: "50 pattern-triggered alerts",
        frequency: "monthly",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FATF Guidance on Virtual Assets and VASPs",
      "FinCEN Advisory on NFTs",
      "5AMLD/6AMLD Risk-Based Approach",
      "MiCA Art. 76-77",
    ],
    industryRelevance: [
      "nft_marketplace",
      "art_market",
      "collectibles",
      "cryptocurrency",
      "financial_services",
    ],
    priority: "high",
    implementationGuidance:
      "Document NFT-specific ML typologies (rapid flipping, pricing anomalies, mixer interactions). Deploy ML models for anomaly detection. Implement velocity rules for rapid transaction sequences. Create alert correlation to link related suspicious activities. Update typologies based on regulatory guidance and industry trends.",
    controlOwner: "AML Analytics Lead",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // ============================================================================
  // CONSUMER PROTECTION AND DISCLOSURE - 3 Controls
  // ============================================================================

  // 13. Price Transparency and Disclosure
  createNFTControl({
    controlId: "NFT-PRICE-013",
    category: "CONSUMER PROTECTION",
    subcategory: "Pricing Transparency",
    title: "NFT Price Transparency and Fee Disclosure",
    controlStatement: {
      who: "Product Team and Legal Compliance",
      what: "Provide clear, accurate, and complete disclosure of NFT pricing including all fees, royalties, gas costs, and total transaction costs before purchase confirmation",
      when: "At listing display, in shopping cart, and prior to transaction confirmation",
      how: "Through standardized price breakdown UI, real-time gas estimation, fee disclosure popups, and transaction confirmation summaries",
      evidence: [
        "Price disclosure policy documentation",
        "UI/UX screenshots showing price breakdowns",
        "Fee schedule documentation and version history",
        "Gas estimation accuracy analysis",
        "Consumer complaint records related to pricing",
        "A/B testing records for disclosure clarity",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 3,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 2,
    },
    testProcedures: [
      {
        procedureId: "NFT-PRICE-013-T1",
        description: "Review purchase flow for complete fee disclosure compliance",
        testType: "observation",
        sampleSize: "Full purchase flow across 5 transaction types",
        frequency: "quarterly",
        automatable: false,
      },
      {
        procedureId: "NFT-PRICE-013-T2",
        description: "Verify gas estimation accuracy against actual transaction costs",
        testType: "reperformance",
        sampleSize: "100 completed transactions",
        frequency: "monthly",
        automatable: true,
      },
      {
        procedureId: "NFT-PRICE-013-T3",
        description: "Analyze consumer complaints for pricing transparency issues",
        testType: "inspection",
        sampleSize: "All pricing-related complaints",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "FTC Act Section 5 (Unfair or Deceptive Acts)",
      "EU Consumer Rights Directive Art. 6",
      "Digital Services Act Art. 26",
      "California Consumer Protection Act",
      "MiCA Art. 68 (Fair Treatment)",
    ],
    industryRelevance: ["nft_marketplace", "art_market", "gaming", "collectibles", "e-commerce"],
    priority: "high",
    implementationGuidance:
      "Display all-in pricing prominently. Show fee breakdown (platform fee, creator royalty, gas estimate). Provide gas price selector with cost implications. Implement pre-transaction cost confirmation. Track and reduce drip pricing complaints.",
    controlOwner: "Head of Product",
    frequency: "continuous",
    automationLevel: "partial",
    maturityLevel: "defined",
  }),

  // 14. Buyer Rights and Refund Policy
  createNFTControl({
    controlId: "NFT-BUYER-014",
    category: "CONSUMER PROTECTION",
    subcategory: "Buyer Rights",
    title: "Buyer Rights Disclosure and Purchase Protection",
    controlStatement: {
      who: "Legal Team and Customer Experience",
      what: "Clearly disclose buyer rights, limitations of NFT purchases, cancellation policies, and any available purchase protections or dispute resolution options",
      when: "Prior to purchase and accessible from account dashboard",
      how: "Through terms of service, purchase flow disclosures, help center documentation, and dispute resolution portal",
      evidence: [
        "Terms of service with buyer rights section",
        "Pre-purchase disclosure records",
        "Cancellation and refund policy documentation",
        "Dispute resolution case records",
        "Consumer acknowledgment logs",
        "Help center documentation coverage",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 3,
      inherentImpact: 3,
      controlEffectiveness: 3,
      residualLikelihood: 2,
      residualImpact: 2,
    },
    testProcedures: [
      {
        procedureId: "NFT-BUYER-014-T1",
        description: "Review buyer rights disclosures for legal completeness and clarity",
        testType: "inspection",
        sampleSize: "All buyer-facing legal documents",
        frequency: "annual",
        automatable: false,
      },
      {
        procedureId: "NFT-BUYER-014-T2",
        description: "Verify dispute resolution process accessibility and response times",
        testType: "inspection",
        sampleSize: "25 buyer disputes",
        frequency: "quarterly",
        automatable: true,
      },
    ],
    regulationMappings: [
      "EU Consumer Rights Directive Art. 5-6",
      "FTC Cooling-Off Rule",
      "California Consumer Legal Remedies Act",
      "Digital Services Act Art. 21",
      "MiCA Art. 68 (Consumer Protection)",
    ],
    industryRelevance: ["nft_marketplace", "art_market", "gaming", "collectibles", "e-commerce"],
    priority: "medium",
    implementationGuidance:
      "Create plain-language buyer rights summary. Implement click-to-accept for key disclosures. Build accessible dispute resolution portal. Define refund eligibility criteria (fraudulent listings, failed transactions). Track buyer satisfaction with dispute outcomes.",
    controlOwner: "General Counsel",
    frequency: "annual",
    automationLevel: "manual",
    maturityLevel: "defined",
  }),

  // 15. NFT Authenticity and Provenance Disclosure
  createNFTControl({
    controlId: "NFT-AUTHENTIC-015",
    category: "CONSUMER PROTECTION",
    subcategory: "Authenticity Verification",
    title: "NFT Authenticity and Provenance Disclosure",
    controlStatement: {
      who: "Product Team and Trust and Safety",
      what: "Provide clear, accurate information about NFT authenticity, creator verification status, ownership history, and smart contract details to enable informed purchase decisions",
      when: "On NFT detail pages and prior to purchase confirmation",
      how: "Through blockchain-verified provenance displays, creator verification badges, ownership history timelines, and smart contract transparency tools",
      evidence: [
        "Provenance display feature documentation",
        "Blockchain verification integration records",
        "Creator verification status accuracy audits",
        "Consumer research on disclosure effectiveness",
        "Smart contract audit availability records",
        "Ownership history display accuracy testing",
      ],
    },
    controlType: "preventive",
    riskScoring: {
      inherentLikelihood: 4,
      inherentImpact: 4,
      controlEffectiveness: 4,
      residualLikelihood: 2,
      residualImpact: 3,
    },
    testProcedures: [
      {
        procedureId: "NFT-AUTHENTIC-015-T1",
        description: "Verify provenance display accuracy against blockchain records",
        testType: "reperformance",
        sampleSize: "50 NFT listings across collections",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-AUTHENTIC-015-T2",
        description: "Review creator verification badge accuracy against verification records",
        testType: "inspection",
        sampleSize: "30 verified creator listings",
        frequency: "quarterly",
        automatable: true,
      },
      {
        procedureId: "NFT-AUTHENTIC-015-T3",
        description: "Conduct user research on provenance disclosure comprehension",
        testType: "inquiry",
        sampleSize: "20 platform users",
        frequency: "annual",
        automatable: false,
      },
    ],
    regulationMappings: [
      "FTC Guides for Jewelry and Precious Metals (by analogy)",
      "UCC Article 2 (Merchantability)",
      "EU Consumer Rights Directive",
      "Art Market Principles and Best Practices",
      "MiCA Art. 68 (Information Requirements)",
    ],
    industryRelevance: ["nft_marketplace", "art_market", "collectibles", "luxury_goods", "gaming"],
    priority: "high",
    implementationGuidance:
      "Display complete ownership history with blockchain links. Show creator verification tier prominently. Provide smart contract address and verification status. Implement provenance certificates for high-value NFTs. Link to external contract audits where available.",
    controlOwner: "Head of Product",
    frequency: "continuous",
    automationLevel: "full",
    maturityLevel: "managed",
  }),
];
