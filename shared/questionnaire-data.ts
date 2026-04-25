// Security Questionnaire - 90 Questions across 11 sections
// Industry-aligned assessment covering SOC 2, ISO 27001, NIST CSF, CIS Controls, MiCA/DORA
// Covers: Org Profile, Risk & Governance, Data Governance, Privacy Controls, Security Posture,
// Identity & Access Management, Third-Party Vendors, Integration Security, Operational Resilience,
// Blockchain Security, Compliance Maturity

export interface QuestionOption {
  value: string;
  label: string;
  score: number; // 0-4 scale for scoring
}

export interface Question {
  id: string;
  section: string;
  question: string;
  type: "single" | "multiple" | "text" | "boolean";
  options?: QuestionOption[];
  required: boolean;
  weight: number; // Importance weight for scoring (1-3)
  blockchainOnly?: boolean; // Only show for blockchain-focused orgs
  helpText?: string;
  clarificationTriggers?: string[]; // Option values that trigger clarification text box (e.g., ['yes', 'partial'])
  clarificationPrompt?: string; // Custom prompt text (defaults to "Please be specific or clarify")
}

export interface QuestionSection {
  id: string;
  title: string;
  description: string;
  icon: string;
  questions: Question[];
}

// Standard options for maturity-based questions
const maturityOptions: QuestionOption[] = [
  { value: "none", label: "Not implemented", score: 0 },
  { value: "ad_hoc", label: "Ad-hoc / Informal", score: 1 },
  { value: "partial", label: "Partially implemented", score: 2 },
  { value: "documented", label: "Documented and implemented", score: 3 },
  { value: "optimized", label: "Fully implemented and regularly reviewed", score: 4 },
];

const yesNoPartialOptions: QuestionOption[] = [
  { value: "no", label: "No", score: 0 },
  { value: "planned", label: "Planned", score: 1 },
  { value: "partial", label: "Partially", score: 2 },
  { value: "yes", label: "Yes", score: 4 },
];

const frequencyOptions: QuestionOption[] = [
  { value: "never", label: "Never", score: 0 },
  { value: "annually", label: "Annually", score: 1 },
  { value: "quarterly", label: "Quarterly", score: 2 },
  { value: "monthly", label: "Monthly", score: 3 },
  { value: "continuous", label: "Continuously / Real-time", score: 4 },
];

export const questionnairesSections: QuestionSection[] = [
  // Section 1: Organization Profile (5 questions)
  {
    id: "org_profile",
    title: "Organization Profile",
    description: "Basic information about your organization to tailor our assessment",
    icon: "Building2",
    questions: [
      {
        id: "org_industry",
        section: "org_profile",
        question: "What is your primary business model or use case?",
        type: "single",
        options: [
          // DeFi Sub-categories
          { value: "defi_lending", label: "DeFi - Lending/Borrowing Protocol", score: 0 },
          { value: "dex_amm", label: "DeFi - DEX / AMM (Decentralized Exchange)", score: 0 },
          { value: "defi_yield", label: "DeFi - Yield Aggregator", score: 0 },
          { value: "defi_derivatives", label: "DeFi - Derivatives / Perpetuals", score: 0 },
          { value: "defi_other", label: "DeFi - Other", score: 0 },

          // NFT Sub-categories
          { value: "nft_marketplace", label: "NFT - Marketplace Platform", score: 0 },
          { value: "nft_gaming", label: "NFT - Gaming / Play-to-Earn", score: 0 },
          { value: "nft_collectibles", label: "NFT - Collectibles Platform", score: 0 },
          { value: "nft_other", label: "NFT - Other", score: 0 },

          // Infrastructure Sub-categories
          { value: "l1_l2_infrastructure", label: "Infrastructure - L1/L2 Blockchain", score: 0 },
          { value: "oracle_bridge", label: "Infrastructure - Oracle or Bridge Provider", score: 0 },
          {
            value: "custody_wallet",
            label: "Infrastructure - Custody / Wallet Services",
            score: 0,
          },
          { value: "infrastructure_other", label: "Infrastructure - Other", score: 0 },

          // Exchange/Trading
          { value: "cex", label: "Exchange - Centralized Exchange (CEX)", score: 0 },
          { value: "exchange_hybrid", label: "Exchange - Hybrid Exchange", score: 0 },
          { value: "exchange_otc", label: "Exchange - OTC Desk", score: 0 },

          // Gaming/Metaverse
          { value: "gaming_metaverse", label: "Gaming / Metaverse Platform", score: 0 },

          // Non-blockchain
          { value: "fintech", label: "Fintech (non-blockchain)", score: 0 },
          { value: "saas", label: "SaaS / Technology (non-blockchain)", score: 0 },
          { value: "other", label: "Other", score: 0 },
        ],
        required: true,
        weight: 1,
        helpText:
          "Select your primary business model - this will generate a comprehensive compliance program tailored to your use case",
      },
      {
        id: "org_size",
        section: "org_profile",
        question: "How many employees does your organization have?",
        type: "single",
        options: [
          { value: "1-10", label: "1-10 employees", score: 0 },
          { value: "11-50", label: "11-50 employees", score: 0 },
          { value: "51-200", label: "51-200 employees", score: 0 },
          { value: "201-1000", label: "201-1000 employees", score: 0 },
          { value: "1000+", label: "1000+ employees", score: 0 },
        ],
        required: true,
        weight: 1,
      },
      {
        id: "data_volume",
        section: "org_profile",
        question:
          "Approximately how many individual user/customer records does your organization process?",
        type: "single",
        options: [
          { value: "under_1k", label: "Under 1,000", score: 0 },
          { value: "1k_10k", label: "1,000 - 10,000", score: 0 },
          { value: "10k_100k", label: "10,000 - 100,000", score: 0 },
          { value: "100k_1m", label: "100,000 - 1 million", score: 0 },
          { value: "over_1m", label: "Over 1 million", score: 0 },
        ],
        required: true,
        weight: 1,
      },
      {
        id: "jurisdictions",
        section: "org_profile",
        question: "In which jurisdictions do you have users or operate? (Select all that apply)",
        type: "multiple",
        options: [
          { value: "eu", label: "European Union (GDPR)", score: 0 },
          { value: "us", label: "United States (CCPA/state laws)", score: 0 },
          { value: "uk", label: "United Kingdom", score: 0 },
          { value: "apac", label: "Asia Pacific", score: 0 },
          { value: "latam", label: "Latin America", score: 0 },
          { value: "global", label: "Global / Worldwide", score: 0 },
        ],
        required: true,
        weight: 1,
      },
      {
        id: "blockchain_focused",
        section: "org_profile",
        question: "Does your organization build on or interact with blockchain technology?",
        type: "boolean",
        required: true,
        weight: 1,
        helpText: "This will unlock additional blockchain-specific questions",
      },
      {
        id: "additional_services",
        section: "org_profile",
        question:
          "Which of these additional features or services does your platform offer? (Select all that apply)",
        type: "multiple",
        options: [
          { value: "custody_services", label: "Wallet/Custody Services", score: 0 },
          { value: "staking_validation", label: "Staking/Validation Services", score: 0 },
          { value: "dao_governance", label: "Governance/DAO Tools", score: 0 },
          {
            value: "nft_functionality",
            label: "NFT Functionality (minting, trading, display)",
            score: 0,
          },
          { value: "fiat_onramp", label: "Fiat On/Off Ramps", score: 0 },
          { value: "crosschain_bridge", label: "Cross-Chain Bridging", score: 0 },
          { value: "native_token", label: "Native Protocol Token", score: 0 },
          { value: "kyc_aml", label: "KYC/AML Verification", score: 0 },
          { value: "none", label: "None of the above", score: 0 },
        ],
        required: false,
        weight: 1,
        blockchainOnly: true,
        helpText:
          "These selections will add relevant compliance requirements to your comprehensive program",
      },
    ],
  },

  // Section 2: Risk & Governance (5 questions) - NEW
  {
    id: "risk_governance",
    title: "Risk & Governance",
    description:
      "Enterprise risk management and governance practices aligned with SOC 2, ISO 27001, and NIST CSF",
    icon: "ShieldCheck",
    questions: [
      {
        id: "risk_assessment_frequency",
        section: "risk_governance",
        question:
          "How often do you perform documented enterprise security and privacy risk assessments?",
        type: "single",
        options: [
          { value: "never", label: "Never", score: 0 },
          { value: "planned", label: "Planned but not yet conducted", score: 1 },
          { value: "annual", label: "Annually", score: 2 },
          { value: "semi_annual", label: "Semi-annually", score: 3 },
          { value: "quarterly", label: "Quarterly or more frequently", score: 4 },
        ],
        required: true,
        weight: 3,
        clarificationTriggers: ["annual", "semi_annual", "quarterly"],
        clarificationPrompt:
          "Please describe your risk assessment methodology and when it was last conducted",
      },
      {
        id: "asset_inventory",
        section: "risk_governance",
        question:
          "Do you maintain real-time inventories of hardware, software, cloud resources, and (if applicable) blockchain nodes/smart contracts?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 3,
        helpText: "CIS Control 1 & 2 require comprehensive asset inventories",
      },
      {
        id: "policy_ownership",
        section: "risk_governance",
        question:
          "Is there a designated owner for each security/privacy policy with defined review cycles?",
        type: "single",
        options: [
          { value: "no", label: "No policy ownership assigned", score: 0 },
          { value: "informal", label: "Informal ownership without review cycles", score: 1 },
          { value: "partial", label: "Some policies have owners and review cycles", score: 2 },
          {
            value: "yes_documented",
            label: "All policies have documented owners and review cycles",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
        clarificationTriggers: ["partial", "yes_documented"],
        clarificationPrompt: "Please describe your policy review cycle frequency",
      },
      {
        id: "control_testing",
        section: "risk_governance",
        question: "Do you regularly test the effectiveness of security and privacy controls?",
        type: "single",
        options: [
          { value: "never", label: "Never tested", score: 0 },
          { value: "after_incidents", label: "Only after incidents", score: 1 },
          { value: "annual", label: "Annual testing", score: 2 },
          { value: "ongoing", label: "Ongoing testing program", score: 4 },
        ],
        required: true,
        weight: 2,
        helpText: "SOC 2 and ISO 27001 require evidence of control testing",
      },
      {
        id: "config_baselines",
        section: "risk_governance",
        question: "Are secure configuration baselines enforced for production infrastructure?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 2,
        helpText: "CIS Controls require hardened configurations for all systems",
      },
    ],
  },

  // Section 3: Data Governance (11 questions)
  {
    id: "data_governance",
    title: "Data Governance",
    description: "How your organization manages and controls data assets",
    icon: "Database",
    questions: [
      {
        id: "data_inventory",
        section: "data_governance",
        question:
          "Do you maintain a comprehensive inventory of personal data you collect and process?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 3,
      },
      {
        id: "data_classification",
        section: "data_governance",
        question:
          "Do you have a data classification scheme (e.g., public, internal, confidential, secret)?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 2,
        clarificationTriggers: ["yes", "partial"],
        clarificationPrompt: "Please describe your classification levels and how they are applied",
      },
      {
        id: "data_retention",
        section: "data_governance",
        question: "Do you have documented data retention and deletion policies?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 3,
      },
      {
        id: "data_mapping",
        section: "data_governance",
        question:
          "Have you mapped data flows showing how personal data moves through your systems?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 2,
        clarificationTriggers: ["yes", "partial"],
        clarificationPrompt: "Please describe your data mapping methodology or tools used",
      },
      {
        id: "third_party_data",
        section: "data_governance",
        question:
          "Do you maintain an inventory of third parties with whom you share personal data?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 2,
      },
      {
        id: "data_quality",
        section: "data_governance",
        question: "Do you have processes to ensure personal data accuracy and quality?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 1,
      },
      {
        id: "dpo_assigned",
        section: "data_governance",
        question: "Have you designated a Data Protection Officer (DPO) or privacy lead?",
        type: "single",
        options: [
          { value: "no", label: "No", score: 0 },
          { value: "planned", label: "Planned", score: 1 },
          { value: "informal", label: "Informal role assigned", score: 2 },
          { value: "formal", label: "Formal DPO appointed", score: 4 },
        ],
        required: true,
        weight: 2,
        clarificationTriggers: ["informal", "formal"],
        clarificationPrompt: "Please provide the name/title of your DPO or privacy lead",
      },
      {
        id: "data_minimization",
        section: "data_governance",
        question: "Do you practice data minimization (collecting only what is necessary)?",
        type: "single",
        options: [
          { value: "no", label: "No formal policy", score: 0 },
          { value: "awareness", label: "Awareness but inconsistent application", score: 1 },
          { value: "policy", label: "Documented policy in place", score: 2 },
          { value: "enforced", label: "Enforced with regular reviews of data collected", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "data_anonymization",
        section: "data_governance",
        question: "Do you use anonymization or pseudonymization techniques for personal data?",
        type: "single",
        options: [
          { value: "no", label: "No anonymization practices", score: 0 },
          { value: "adhoc", label: "Ad-hoc anonymization", score: 1 },
          { value: "documented", label: "Documented anonymization procedures", score: 2 },
          { value: "systematic", label: "Systematic anonymization with validation", score: 4 },
        ],
        required: true,
        weight: 2,
        helpText:
          "Pseudonymization replaces identifiers; anonymization removes all identifying data",
      },
      {
        id: "data_lineage",
        section: "data_governance",
        question:
          "Can you trace data lineage (origin, transformations, destinations) for personal data?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 2,
        clarificationTriggers: ["yes", "partial"],
        clarificationPrompt: "Please describe your data lineage tracking tools or methods",
      },
      {
        id: "dpa_management",
        section: "data_governance",
        question:
          "Do you have Data Processing Agreements (DPAs) in place with all data processors?",
        type: "single",
        options: [
          { value: "no", label: "No DPAs in place", score: 0 },
          { value: "some", label: "Some processors have DPAs", score: 1 },
          { value: "most", label: "Most processors have DPAs", score: 2 },
          { value: "all", label: "All processors have DPAs with regular reviews", score: 4 },
        ],
        required: true,
        weight: 3,
      },
    ],
  },

  // Section 4: Privacy Controls (11 questions) - consolidated cookie_consent and marketing_consent
  {
    id: "privacy_controls",
    title: "Privacy Controls",
    description: "Privacy rights management and regulatory compliance controls",
    icon: "Shield",
    questions: [
      {
        id: "privacy_policy",
        section: "privacy_controls",
        question: "Do you have a published privacy policy that explains data collection and use?",
        type: "single",
        options: [
          { value: "no", label: "No privacy policy", score: 0 },
          { value: "basic", label: "Basic policy exists", score: 1 },
          { value: "comprehensive", label: "Comprehensive policy", score: 3 },
          { value: "reviewed", label: "Comprehensive and regularly reviewed", score: 4 },
        ],
        required: true,
        weight: 3,
      },
      {
        id: "consent_management",
        section: "privacy_controls",
        question: "Do you have mechanisms to collect, record, and manage user consent?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 3,
      },
      {
        id: "dsar_process",
        section: "privacy_controls",
        question: "Do you have a process to handle Data Subject Access Requests (DSARs)?",
        type: "single",
        options: [
          { value: "none", label: "No process in place", score: 0 },
          { value: "manual", label: "Manual/ad-hoc process", score: 1 },
          { value: "documented", label: "Documented process", score: 2 },
          { value: "automated", label: "Partially automated", score: 3 },
          { value: "fully_automated", label: "Fully automated with SLA tracking", score: 4 },
        ],
        required: true,
        weight: 3,
      },
      {
        id: "data_deletion",
        section: "privacy_controls",
        question:
          "Can you fulfill data deletion (right to erasure) requests within regulatory timelines?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 3,
      },
      {
        id: "breach_notification",
        section: "privacy_controls",
        question:
          "Do you have a data breach notification process aligned with regulatory requirements?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 3,
        clarificationTriggers: ["documented", "optimized"],
        clarificationPrompt:
          "Please describe your breach notification timeline and key stakeholders involved",
      },
      {
        id: "pia_process",
        section: "privacy_controls",
        question:
          "Do you conduct Privacy Impact Assessments (PIAs) for new products or high-risk processing?",
        type: "single",
        options: [
          { value: "never", label: "Never conducted", score: 0 },
          { value: "sometimes", label: "Sometimes for major projects", score: 1 },
          { value: "required", label: "Required for high-risk activities", score: 3 },
          { value: "standard", label: "Standard practice for all new processing", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "cross_border",
        section: "privacy_controls",
        question:
          "Do you have mechanisms for lawful cross-border data transfers (e.g., SCCs, adequacy)?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 2,
        clarificationTriggers: ["yes", "partial"],
        clarificationPrompt:
          "Please specify which mechanisms you use (e.g., SCCs, adequacy decisions, BCRs)",
      },
      {
        id: "privacy_training",
        section: "privacy_controls",
        question: "Do employees receive privacy awareness training?",
        type: "single",
        options: [
          { value: "none", label: "No training provided", score: 0 },
          { value: "onboarding", label: "Only during onboarding", score: 1 },
          { value: "annual", label: "Annual training", score: 2 },
          { value: "ongoing", label: "Ongoing with role-specific modules", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "consent_mechanisms",
        section: "privacy_controls",
        question:
          "Do you have comprehensive consent mechanisms covering cookies, marketing, and data processing preferences?",
        type: "single",
        options: [
          { value: "none", label: "No consent mechanisms", score: 0 },
          { value: "basic", label: "Basic accept/reject banner only", score: 1 },
          {
            value: "categories",
            label: "Category-based consent (cookies, marketing separated)",
            score: 2,
          },
          {
            value: "granular",
            label: "Granular consent with vendor-level control and preference center",
            score: 4,
          },
        ],
        required: true,
        weight: 3,
        helpText:
          "Required for GDPR and similar regulations - users should control cookies, marketing, and data processing separately",
      },
      {
        id: "childrens_privacy",
        section: "privacy_controls",
        question:
          "If applicable, do you have controls for children's data (COPPA, age verification)?",
        type: "single",
        options: [
          { value: "na", label: "Not applicable (no children's data)", score: 4 },
          { value: "no", label: "No specific controls", score: 0 },
          { value: "basic", label: "Age gate only", score: 1 },
          {
            value: "comprehensive",
            label: "Comprehensive age verification and parental consent",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "automated_decisions",
        section: "privacy_controls",
        question: "Do you provide transparency about automated decision-making and profiling?",
        type: "single",
        options: [
          { value: "na", label: "No automated decision-making used", score: 4 },
          { value: "no", label: "No transparency provided", score: 0 },
          { value: "disclosed", label: "Disclosed in privacy policy", score: 2 },
          {
            value: "full",
            label: "Full transparency with opt-out and human review options",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
        helpText:
          "GDPR Article 22 requires transparency for automated decisions with significant effects",
      },
    ],
  },

  // Section 5: Security Posture (14 questions)
  {
    id: "security_posture",
    title: "Security Posture",
    description: "Technical and organizational security measures",
    icon: "Lock",
    questions: [
      {
        id: "encryption_at_rest",
        section: "security_posture",
        question: "Is personal data encrypted at rest?",
        type: "single",
        options: [
          { value: "no", label: "No encryption", score: 0 },
          { value: "partial", label: "Some data encrypted", score: 2 },
          { value: "all", label: "All personal data encrypted", score: 4 },
        ],
        required: true,
        weight: 3,
      },
      {
        id: "encryption_transit",
        section: "security_posture",
        question: "Is personal data encrypted in transit (TLS/HTTPS)?",
        type: "single",
        options: [
          { value: "no", label: "No encryption", score: 0 },
          { value: "partial", label: "Partially (some endpoints)", score: 2 },
          { value: "all", label: "All data encrypted in transit", score: 4 },
        ],
        required: true,
        weight: 3,
      },
      {
        id: "access_control",
        section: "security_posture",
        question:
          "Do you implement role-based access control (RBAC) for systems containing personal data?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 3,
      },
      {
        id: "mfa",
        section: "security_posture",
        question:
          "Is multi-factor authentication (MFA) required for accessing systems with personal data?",
        type: "single",
        options: [
          { value: "no", label: "No MFA", score: 0 },
          { value: "optional", label: "Optional for users", score: 1 },
          { value: "admin_only", label: "Required for admins only", score: 2 },
          { value: "all", label: "Required for all users", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "vulnerability_mgmt",
        section: "security_posture",
        question: "How often do you conduct vulnerability assessments or penetration testing?",
        type: "single",
        options: frequencyOptions,
        required: true,
        weight: 2,
      },
      {
        id: "incident_response",
        section: "security_posture",
        question: "Do you have a documented incident response plan?",
        type: "single",
        options: [
          { value: "none", label: "No plan exists", score: 0 },
          { value: "informal", label: "Informal process", score: 1 },
          { value: "documented", label: "Documented plan", score: 2 },
          { value: "tested", label: "Documented and regularly tested", score: 4 },
        ],
        required: true,
        weight: 3,
        clarificationTriggers: ["documented", "tested"],
        clarificationPrompt:
          "Please describe when the plan was last tested and key response procedures",
      },
      {
        id: "logging_monitoring",
        section: "security_posture",
        question: "Do you have logging and monitoring for access to personal data?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 2,
      },
      {
        id: "backup_recovery",
        section: "security_posture",
        question:
          "Do you have backup and disaster recovery procedures for systems containing personal data?",
        type: "single",
        options: [
          { value: "none", label: "No backup procedures", score: 0 },
          { value: "manual", label: "Manual backups", score: 1 },
          { value: "automated", label: "Automated backups", score: 2 },
          { value: "tested", label: "Automated with tested recovery", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "endpoint_protection",
        section: "security_posture",
        question: "Do you have endpoint protection (antivirus, EDR) deployed on all devices?",
        type: "single",
        options: [
          { value: "none", label: "No endpoint protection", score: 0 },
          { value: "basic", label: "Basic antivirus only", score: 1 },
          { value: "managed", label: "Centrally managed antivirus", score: 2 },
          { value: "edr", label: "EDR with threat detection and response", score: 4 },
        ],
        required: true,
        weight: 2,
        helpText: "EDR = Endpoint Detection and Response",
      },
      {
        id: "network_segmentation",
        section: "security_posture",
        question: "Is your network segmented to isolate sensitive systems and data?",
        type: "single",
        options: [
          { value: "flat", label: "Flat network structure", score: 0 },
          { value: "basic", label: "Basic VLANs", score: 1 },
          { value: "segmented", label: "Segmented with access controls", score: 2 },
          {
            value: "zero_trust",
            label: "Zero-trust architecture with micro-segmentation",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "sdlc_security",
        section: "security_posture",
        question: "Do you incorporate security into your software development lifecycle (SDLC)?",
        type: "single",
        options: [
          { value: "none", label: "No formal security practices", score: 0 },
          { value: "adhoc", label: "Ad-hoc security reviews", score: 1 },
          { value: "documented", label: "Documented secure coding guidelines", score: 2 },
          {
            value: "integrated",
            label: "Security integrated at every stage (DevSecOps)",
            score: 4,
          },
        ],
        required: true,
        weight: 3,
        clarificationTriggers: ["documented", "integrated"],
        clarificationPrompt:
          "Please describe your secure development practices (e.g., code reviews, SAST, DAST)",
      },
      {
        id: "security_testing_cicd",
        section: "security_posture",
        question: "Do you perform automated security testing in your CI/CD pipeline?",
        type: "single",
        options: [
          { value: "none", label: "No automated security testing", score: 0 },
          { value: "manual", label: "Manual security testing before releases", score: 1 },
          { value: "partial", label: "Some automated scans in pipeline", score: 2 },
          {
            value: "comprehensive",
            label: "Comprehensive SAST, DAST, and SCA in pipeline",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
        helpText:
          "SAST = Static Analysis, DAST = Dynamic Analysis, SCA = Software Composition Analysis",
      },
      {
        id: "change_management",
        section: "security_posture",
        question: "Do you have a formal change management process for production systems?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 2,
        clarificationTriggers: ["documented", "optimized"],
        clarificationPrompt: "Please describe your change approval and rollback procedures",
      },
    ],
  },

  // Section 6: Identity & Access Management (5 questions) - NEW
  {
    id: "identity_access",
    title: "Identity & Access Management",
    description:
      "Access controls, authentication, and identity lifecycle management aligned with CIS Controls and NIST",
    icon: "Users",
    questions: [
      {
        id: "privileged_access_review",
        section: "identity_access",
        question: "Do you conduct quarterly reviews of privileged (admin) access?",
        type: "single",
        options: [
          { value: "no", label: "No regular reviews", score: 0 },
          { value: "annual", label: "Annual reviews only", score: 1 },
          { value: "semi_annual", label: "Semi-annual reviews", score: 2 },
          { value: "quarterly", label: "Quarterly or more frequent reviews", score: 4 },
        ],
        required: true,
        weight: 3,
        helpText: "SOC 2 and ISO 27001 require regular access reviews for privileged accounts",
        clarificationTriggers: ["semi_annual", "quarterly"],
        clarificationPrompt:
          "Please describe your privileged access review process and who is involved",
      },
      {
        id: "joiner_mover_leaver",
        section: "identity_access",
        question:
          "Is there a documented joiner-mover-leaver process for access provisioning and deprovisioning?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 3,
        helpText: "Critical for preventing orphaned accounts and excessive access accumulation",
      },
      {
        id: "service_account_mgmt",
        section: "identity_access",
        question:
          "Do you have controls for service accounts and API credentials (rotation, least privilege)?",
        type: "single",
        options: [
          { value: "no", label: "No specific controls", score: 0 },
          { value: "basic", label: "Basic tracking only", score: 1 },
          { value: "documented", label: "Documented policies with manual rotation", score: 2 },
          {
            value: "automated",
            label: "Automated rotation with least privilege enforcement",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
        clarificationTriggers: ["documented", "automated"],
        clarificationPrompt:
          "Please describe your credential rotation frequency and management approach",
      },
      {
        id: "session_management",
        section: "identity_access",
        question: "Do you enforce session timeouts and inactive session termination?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 2,
      },
      {
        id: "access_logging",
        section: "identity_access",
        question: "Are all access attempts to sensitive systems logged and reviewed?",
        type: "single",
        options: [
          { value: "no", label: "No access logging", score: 0 },
          { value: "logged_only", label: "Logged but not regularly reviewed", score: 1 },
          { value: "logged_reviewed", label: "Logged with periodic review", score: 2 },
          { value: "real_time", label: "Real-time logging with automated alerting", score: 4 },
        ],
        required: true,
        weight: 2,
        helpText: "NIST CSF and CIS Controls require access logging and monitoring",
      },
    ],
  },

  // Section 7: Third-Party Vendor Management (6 questions)
  {
    id: "vendor_security",
    title: "Third-Party Vendor Management",
    description: "Assessment and ongoing management of vendor security risks",
    icon: "Building",
    questions: [
      {
        id: "vendor_due_diligence",
        section: "vendor_security",
        question: "Do you conduct security due diligence before onboarding new vendors?",
        type: "single",
        options: [
          { value: "none", label: "No formal process", score: 0 },
          { value: "basic", label: "Basic questionnaire only", score: 1 },
          { value: "documented", label: "Documented assessment process", score: 2 },
          {
            value: "comprehensive",
            label: "Comprehensive security evaluation with risk scoring",
            score: 4,
          },
        ],
        required: true,
        weight: 3,
        clarificationTriggers: ["documented", "comprehensive"],
        clarificationPrompt: "Please describe your vendor evaluation criteria and process",
      },
      {
        id: "vendor_security_reviews",
        section: "vendor_security",
        question: "How often do you review the security posture of existing vendors?",
        type: "single",
        options: frequencyOptions,
        required: true,
        weight: 2,
      },
      {
        id: "vendor_contracts",
        section: "vendor_security",
        question: "Do your vendor contracts include security and privacy requirements?",
        type: "single",
        options: [
          { value: "no", label: "No security clauses", score: 0 },
          { value: "basic", label: "Basic terms only", score: 1 },
          { value: "standard", label: "Standard security addendum", score: 2 },
          { value: "comprehensive", label: "Comprehensive DPA with audit rights", score: 4 },
        ],
        required: true,
        weight: 3,
        clarificationTriggers: ["standard", "comprehensive"],
        clarificationPrompt:
          "Please describe the key security requirements in your vendor contracts",
      },
      {
        id: "vendor_access_mgmt",
        section: "vendor_security",
        question: "How do you manage vendor access to your systems and data?",
        type: "single",
        options: [
          { value: "full", label: "Full access similar to employees", score: 0 },
          { value: "limited", label: "Limited access but not tracked", score: 1 },
          { value: "controlled", label: "Controlled access with logging", score: 2 },
          { value: "strict", label: "Least privilege with regular access reviews", score: 4 },
        ],
        required: true,
        weight: 3,
      },
      {
        id: "subprocessor_mgmt",
        section: "vendor_security",
        question: "Do you track and approve vendor subprocessors who may access your data?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 2,
        helpText: "Subprocessors are third parties used by your vendors to process data",
      },
      {
        id: "vendor_offboarding",
        section: "vendor_security",
        question: "Do you have a formal vendor offboarding process that includes data deletion?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 2,
      },
    ],
  },

  // Section 8: Integration Security (6 questions)
  {
    id: "integration_security",
    title: "Integration Security",
    description: "Security controls for APIs, third-party integrations, and cloud services",
    icon: "Plug",
    questions: [
      {
        id: "api_security",
        section: "integration_security",
        question: "How do you secure your API endpoints?",
        type: "single",
        options: [
          { value: "none", label: "No specific security measures", score: 0 },
          { value: "basic", label: "Basic authentication only", score: 1 },
          { value: "standard", label: "OAuth/API keys with rate limiting", score: 2 },
          {
            value: "comprehensive",
            label: "OAuth 2.0 with scopes, rate limiting, and monitoring",
            score: 4,
          },
        ],
        required: true,
        weight: 3,
        clarificationTriggers: ["standard", "comprehensive"],
        clarificationPrompt: "Please describe your API authentication and authorization mechanisms",
      },
      {
        id: "sso_implementation",
        section: "integration_security",
        question: "Have you implemented Single Sign-On (SSO) for employee access?",
        type: "single",
        options: [
          { value: "no", label: "No SSO implementation", score: 0 },
          { value: "partial", label: "Some systems use SSO", score: 2 },
          { value: "all", label: "All critical systems use SSO", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "third_party_sdk",
        section: "integration_security",
        question: "Do you assess security risks of third-party SDKs and libraries?",
        type: "single",
        options: [
          { value: "no", label: "No assessment process", score: 0 },
          { value: "sometimes", label: "Occasional reviews", score: 1 },
          { value: "documented", label: "Documented review process", score: 2 },
          {
            value: "automated",
            label: "Automated vulnerability scanning with SCA tools",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
        helpText: "SCA = Software Composition Analysis",
      },
      {
        id: "webhook_security",
        section: "integration_security",
        question: "How do you secure incoming webhooks from third parties?",
        type: "single",
        options: [
          { value: "none", label: "No validation", score: 0 },
          { value: "basic", label: "Basic URL validation", score: 1 },
          { value: "signed", label: "Signature verification", score: 3 },
          {
            value: "comprehensive",
            label: "Signature verification with IP allowlisting and rate limiting",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "cloud_security",
        section: "integration_security",
        question: "How do you secure your cloud infrastructure (AWS, GCP, Azure)?",
        type: "single",
        options: [
          { value: "default", label: "Default cloud provider settings", score: 0 },
          { value: "basic", label: "Some hardening applied", score: 1 },
          { value: "documented", label: "Documented security baseline", score: 2 },
          { value: "mature", label: "Cloud security posture management with IaC", score: 4 },
        ],
        required: true,
        weight: 3,
        helpText: "IaC = Infrastructure as Code",
      },
      {
        id: "integration_monitoring",
        section: "integration_security",
        question: "Do you monitor third-party integration health and security events?",
        type: "single",
        options: [
          { value: "none", label: "No monitoring", score: 0 },
          { value: "manual", label: "Manual periodic checks", score: 1 },
          { value: "alerting", label: "Automated alerting on failures", score: 2 },
          {
            value: "comprehensive",
            label: "Comprehensive monitoring with security event correlation",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
      },
    ],
  },

  // Section 9: Operational Resilience (5 questions) - NEW
  {
    id: "operational_resilience",
    title: "Operational Resilience",
    description:
      "Business continuity, disaster recovery, and incident management aligned with DORA and ISO 22301",
    icon: "Activity",
    questions: [
      {
        id: "bcp_dr_testing",
        section: "operational_resilience",
        question: "When was your last full business continuity/disaster recovery exercise?",
        type: "single",
        options: [
          { value: "never", label: "Never conducted", score: 0 },
          { value: "over_24mo", label: "Over 24 months ago", score: 1 },
          { value: "12_24mo", label: "12-24 months ago", score: 2 },
          { value: "under_12mo", label: "Within the last 12 months", score: 4 },
        ],
        required: true,
        weight: 3,
        helpText: "DORA and ISO 22301 require regular BC/DR testing",
        clarificationTriggers: ["12_24mo", "under_12mo"],
        clarificationPrompt:
          "Please describe the scope of your last BC/DR exercise and key findings",
      },
      {
        id: "incident_reporting_timeline",
        section: "operational_resilience",
        question:
          "Do you have incident classification and reporting procedures meeting regulatory timelines (e.g., DORA 4/24/72-hour requirements)?",
        type: "single",
        options: [
          { value: "no", label: "No formal procedures", score: 0 },
          { value: "planned", label: "Planned but not implemented", score: 1 },
          { value: "documented", label: "Documented procedures", score: 3 },
          { value: "tested", label: "Documented and tested with drills", score: 4 },
        ],
        required: true,
        weight: 3,
        helpText: "DORA requires specific incident reporting timelines for financial entities",
      },
      {
        id: "scenario_testing",
        section: "operational_resilience",
        question: "Do you conduct tabletop exercises or scenario testing for major incident types?",
        type: "single",
        options: [
          { value: "never", label: "Never conducted", score: 0 },
          { value: "adhoc", label: "Ad-hoc when time permits", score: 1 },
          { value: "annual", label: "Annual exercises", score: 2 },
          { value: "regular", label: "Regular exercises with varied scenarios", score: 4 },
        ],
        required: true,
        weight: 2,
        clarificationTriggers: ["annual", "regular"],
        clarificationPrompt: "Please describe the scenarios covered in your tabletop exercises",
      },
      {
        id: "third_party_concentration",
        section: "operational_resilience",
        question: "Have you assessed concentration risk from critical third-party dependencies?",
        type: "single",
        options: yesNoPartialOptions,
        required: true,
        weight: 2,
        helpText: "DORA specifically requires assessment of ICT third-party concentration risk",
      },
      {
        id: "recovery_objectives",
        section: "operational_resilience",
        question:
          "Are Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO) defined and tested?",
        type: "single",
        options: [
          { value: "no", label: "Not defined", score: 0 },
          { value: "defined_only", label: "Defined but not tested", score: 1 },
          { value: "tested", label: "Defined and tested", score: 3 },
          { value: "met", label: "Defined, tested, and consistently met", score: 4 },
        ],
        required: true,
        weight: 2,
        clarificationTriggers: ["tested", "met"],
        clarificationPrompt: "Please provide your RTO and RPO targets for critical systems",
      },
    ],
  },

  // Section 10: Blockchain Security (12 questions) - EXPANDED
  {
    id: "blockchain_security",
    title: "Blockchain Security",
    description:
      "Security controls specific to blockchain, crypto operations, and MiCA/DORA compliance",
    icon: "Blocks",
    questions: [
      {
        id: "wallet_security",
        section: "blockchain_security",
        question: "How do you secure private keys and wallet access?",
        type: "single",
        options: [
          { value: "software", label: "Software wallet only", score: 1 },
          { value: "hardware", label: "Hardware wallet / HSM", score: 2 },
          { value: "multisig", label: "Multi-signature with hardware", score: 3 },
          { value: "mpc", label: "MPC or institutional-grade custody", score: 4 },
        ],
        required: true,
        weight: 3,
        blockchainOnly: true,
      },
      {
        id: "smart_contract_audit",
        section: "blockchain_security",
        question: "Have your smart contracts been audited by a third party?",
        type: "single",
        options: [
          { value: "no", label: "No audit", score: 0 },
          { value: "internal", label: "Internal review only", score: 1 },
          { value: "single", label: "Single third-party audit", score: 2 },
          { value: "multiple", label: "Multiple audits with ongoing monitoring", score: 4 },
        ],
        required: true,
        weight: 3,
        blockchainOnly: true,
        clarificationTriggers: ["single", "multiple"],
        clarificationPrompt: "Please list the auditing firm(s) and when audits were completed",
      },
      {
        id: "onchain_data",
        section: "blockchain_security",
        question: "How do you handle personal data that may be stored on-chain?",
        type: "single",
        options: [
          { value: "none", label: "No personal data on-chain", score: 4 },
          { value: "hashed", label: "Only hashed/pseudonymized data", score: 3 },
          { value: "encrypted", label: "Encrypted personal data", score: 2 },
          { value: "plaintext", label: "Some plaintext personal data", score: 0 },
        ],
        required: true,
        weight: 3,
        blockchainOnly: true,
        helpText: "On-chain data is immutable, which creates privacy challenges",
      },
      {
        id: "crypto_shredding",
        section: "blockchain_security",
        question: "Do you use crypto-shredding or similar techniques for data erasure?",
        type: "single",
        options: [
          { value: "no", label: "No", score: 0 },
          { value: "aware", label: "Aware but not implemented", score: 1 },
          { value: "partial", label: "Partially implemented", score: 2 },
          { value: "yes", label: "Fully implemented", score: 4 },
        ],
        required: true,
        weight: 3,
        blockchainOnly: true,
        helpText: "Crypto-shredding enables GDPR-compliant data erasure on blockchain",
        clarificationTriggers: ["partial", "yes"],
        clarificationPrompt: "Please describe your crypto-shredding implementation approach",
      },
      {
        id: "defi_controls",
        section: "blockchain_security",
        question:
          "Do you have controls for DeFi-specific risks (e.g., flash loans, oracle manipulation)?",
        type: "single",
        options: [
          { value: "na", label: "Not applicable to our business", score: 0 },
          { value: "no", label: "No controls", score: 0 },
          { value: "basic", label: "Basic controls", score: 2 },
          { value: "comprehensive", label: "Comprehensive risk mitigation", score: 4 },
        ],
        required: true,
        weight: 2,
        blockchainOnly: true,
      },
      {
        id: "regulatory_compliance",
        section: "blockchain_security",
        question: "Are you preparing for MiCA, DORA, or other blockchain-specific regulations?",
        type: "single",
        options: [
          { value: "unaware", label: "Not aware of these regulations", score: 0 },
          { value: "aware", label: "Aware but not started", score: 1 },
          { value: "planning", label: "Planning compliance program", score: 2 },
          { value: "implementing", label: "Actively implementing", score: 3 },
          { value: "compliant", label: "Already compliant or certified", score: 4 },
        ],
        required: true,
        weight: 2,
        blockchainOnly: true,
        clarificationTriggers: ["planning", "implementing", "compliant"],
        clarificationPrompt: "Please specify which regulations and your target compliance timeline",
      },
      {
        id: "key_custody",
        section: "blockchain_security",
        question: "How are private keys and seed phrases stored and protected?",
        type: "single",
        options: [
          { value: "hot_only", label: "Hot wallets only", score: 0 },
          { value: "cold_backup", label: "Cold storage with manual backups", score: 1 },
          { value: "hsm_mpc", label: "HSM or MPC with dual control", score: 3 },
          { value: "segmented_hsm", label: "Segmented HSM with monitored access", score: 4 },
        ],
        required: true,
        weight: 3,
        blockchainOnly: true,
        helpText: "MiCA and institutional standards require robust key custody controls",
      },
      {
        id: "smart_contract_change_mgmt",
        section: "blockchain_security",
        question:
          "Are smart contracts subject to controlled deployment gates and change management?",
        type: "single",
        options: [
          { value: "no", label: "No formal process", score: 0 },
          { value: "adhoc", label: "Ad-hoc approvals", score: 1 },
          { value: "single_gate", label: "Single approval gate before deployment", score: 2 },
          { value: "multi_stage", label: "Multi-stage gates with audit trail", score: 4 },
        ],
        required: true,
        weight: 3,
        blockchainOnly: true,
        clarificationTriggers: ["single_gate", "multi_stage"],
        clarificationPrompt: "Please describe your smart contract deployment approval process",
      },
      {
        id: "node_validator_resilience",
        section: "blockchain_security",
        question: "Do you have redundancy and failover for blockchain nodes/validators?",
        type: "single",
        options: [
          { value: "single_node", label: "Single node without backup", score: 0 },
          { value: "basic_backup", label: "Basic backup node", score: 1 },
          { value: "redundant", label: "Redundant nodes across regions", score: 2 },
          { value: "full_ha", label: "Full high-availability with automated failover", score: 4 },
        ],
        required: true,
        weight: 2,
        blockchainOnly: true,
      },
      {
        id: "oracle_bridge_security",
        section: "blockchain_security",
        question: "If using oracles or bridges, have you assessed their security and reliability?",
        type: "single",
        options: [
          { value: "na", label: "Not applicable (no oracles/bridges)", score: -1 },
          { value: "no", label: "No assessment conducted", score: 0 },
          { value: "basic", label: "Basic vendor review", score: 1 },
          { value: "comprehensive", label: "Comprehensive security assessment", score: 4 },
        ],
        required: true,
        weight: 2,
        blockchainOnly: true,
        helpText: "Oracles and bridges are common attack vectors in blockchain systems",
      },
      {
        id: "aml_travel_rule",
        section: "blockchain_security",
        question: "Do you have AML/KYC procedures and Travel Rule compliance for fund transfers?",
        type: "single",
        options: [
          { value: "na", label: "Not applicable (no fund transfers)", score: -1 },
          { value: "no", label: "No AML/KYC procedures", score: 0 },
          { value: "partial", label: "Basic KYC only", score: 2 },
          {
            value: "comprehensive",
            label: "Comprehensive AML/KYC with Travel Rule compliance",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
        blockchainOnly: true,
        helpText: "MiCA and FATF require Travel Rule compliance for crypto asset transfers",
      },
      {
        id: "slashing_risk",
        section: "blockchain_security",
        question: "Do you have protections against validator slashing and double-signing?",
        type: "single",
        options: [
          { value: "na", label: "Not applicable (no validators)", score: -1 },
          { value: "no", label: "No specific protections", score: 0 },
          { value: "basic", label: "Basic monitoring and alerts", score: 1 },
          {
            value: "comprehensive",
            label: "Comprehensive protections with redundancy and monitoring",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
        blockchainOnly: true,
        helpText: "Slashing can result in significant financial loss for validators",
      },
    ],
  },

  // Section 11: Compliance Maturity (10 questions)
  {
    id: "compliance_maturity",
    title: "Compliance Maturity",
    description: "Current compliance certifications and program maturity",
    icon: "Award",
    questions: [
      {
        id: "existing_certs",
        section: "compliance_maturity",
        question:
          "Which compliance certifications or attestations do you currently hold? (Select all)",
        type: "multiple",
        options: [
          { value: "none", label: "None", score: 0 },
          { value: "soc2_type1", label: "SOC 2 Type I", score: 2 },
          { value: "soc2_type2", label: "SOC 2 Type II", score: 3 },
          { value: "iso27001", label: "ISO 27001", score: 3 },
          { value: "gdpr_readiness", label: "GDPR Readiness Assessment", score: 1 },
          { value: "hipaa", label: "HIPAA", score: 2 },
          { value: "pci_dss", label: "PCI DSS", score: 2 },
          { value: "other", label: "Other", score: 1 },
        ],
        required: true,
        weight: 2,
        clarificationTriggers: ["other"],
        clarificationPrompt: "Please specify which other certifications you hold",
      },
      {
        id: "policy_framework",
        section: "compliance_maturity",
        question: "Do you have a documented information security policy framework?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 2,
      },
      {
        id: "risk_assessment",
        section: "compliance_maturity",
        question: "How often do you conduct formal risk assessments?",
        type: "single",
        options: frequencyOptions,
        required: true,
        weight: 2,
      },
      {
        id: "vendor_management",
        section: "compliance_maturity",
        question: "Do you have a vendor/third-party risk management program?",
        type: "single",
        options: maturityOptions,
        required: true,
        weight: 2,
      },
      {
        id: "compliance_monitoring",
        section: "compliance_maturity",
        question: "Do you have ongoing compliance monitoring and reporting?",
        type: "single",
        options: [
          { value: "none", label: "No monitoring", score: 0 },
          { value: "annual", label: "Annual compliance review", score: 1 },
          { value: "periodic", label: "Periodic assessments", score: 2 },
          { value: "continuous", label: "Continuous monitoring with dashboards", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "audit_trail",
        section: "compliance_maturity",
        question: "Do you maintain audit trails for compliance-relevant activities?",
        type: "single",
        options: [
          { value: "none", label: "No audit trails", score: 0 },
          { value: "basic", label: "Basic logging", score: 1 },
          { value: "comprehensive", label: "Comprehensive audit logs", score: 3 },
          { value: "immutable", label: "Immutable, tamper-proof audit logs", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "internal_audit",
        section: "compliance_maturity",
        question: "Do you conduct internal audits of your security and privacy controls?",
        type: "single",
        options: [
          { value: "never", label: "No internal audits", score: 0 },
          { value: "reactive", label: "Only after incidents", score: 1 },
          { value: "annual", label: "Annual internal audits", score: 2 },
          { value: "ongoing", label: "Ongoing audit program with formal reporting", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "regulatory_tracking",
        section: "compliance_maturity",
        question: "Do you actively track regulatory changes that affect your business?",
        type: "single",
        options: [
          { value: "no", label: "No tracking mechanism", score: 0 },
          { value: "adhoc", label: "Ad-hoc monitoring", score: 1 },
          { value: "subscribed", label: "Subscribed to regulatory updates", score: 2 },
          {
            value: "proactive",
            label: "Proactive tracking with impact assessment process",
            score: 4,
          },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "board_reporting",
        section: "compliance_maturity",
        question: "Do you report security and privacy metrics to leadership/board?",
        type: "single",
        options: [
          { value: "never", label: "No reporting to leadership", score: 0 },
          { value: "incident", label: "Only during incidents", score: 1 },
          { value: "periodic", label: "Periodic reports (quarterly/annually)", score: 2 },
          { value: "regular", label: "Regular board-level dashboards and KPIs", score: 4 },
        ],
        required: true,
        weight: 2,
      },
      {
        id: "compliance_kpis",
        section: "compliance_maturity",
        question: "Do you track Key Performance Indicators (KPIs) for your compliance program?",
        type: "single",
        options: [
          { value: "no", label: "No compliance KPIs", score: 0 },
          { value: "basic", label: "Basic metrics (e.g., training completion)", score: 1 },
          { value: "comprehensive", label: "Comprehensive metrics across controls", score: 2 },
          { value: "mature", label: "Mature KPI program with benchmarking and targets", score: 4 },
        ],
        required: true,
        weight: 2,
        clarificationTriggers: ["comprehensive", "mature"],
        clarificationPrompt: "Please describe your key compliance KPIs and how they are tracked",
      },
    ],
  },
];

// Transform a question into an actionable improvement statement
function getGapDescription(questionId: string, questionText: string, sectionId: string): string {
  // Map question IDs to meaningful improvement descriptions (IDs match questionnaire-data.ts)
  const gapDescriptions: Record<string, string> = {
    // Risk & Governance (NEW)
    risk_assessment_frequency:
      "Establish a regular enterprise risk assessment schedule (at least annually) with documented methodology",
    asset_inventory:
      "Implement real-time asset inventory tracking for hardware, software, cloud resources, and blockchain components",
    policy_ownership:
      "Assign designated owners for each security and privacy policy with defined review cycles",
    control_testing:
      "Establish an ongoing program to test the effectiveness of security and privacy controls",
    config_baselines:
      "Define and enforce secure configuration baselines for all production infrastructure",

    // Data Governance
    data_inventory:
      "Create a comprehensive inventory of all personal data collected and processed by your organization",
    data_classification:
      "Implement a data classification scheme (public, internal, confidential, secret) to properly categorize sensitive information",
    data_retention:
      "Establish documented data retention and deletion policies with clear timelines",
    data_mapping:
      "Map your data flows to understand how personal data moves through your systems and to third parties",
    third_party_data:
      "Document all third parties with whom you share personal data, including purpose and legal basis",
    data_quality:
      "Implement data quality controls to ensure accuracy and completeness of personal data",
    dpo_assigned:
      "Designate a Data Protection Officer (DPO) or privacy lead to oversee compliance efforts",
    data_minimization:
      "Implement data minimization practices to collect only the data necessary for your stated purposes",
    data_anonymization:
      "Establish anonymization or pseudonymization procedures to reduce privacy risks in data processing",
    data_lineage:
      "Implement data lineage tracking to trace the origin, transformations, and destinations of personal data",
    dpa_management:
      "Ensure Data Processing Agreements (DPAs) are in place with all vendors who process personal data",

    // Privacy Controls
    privacy_policy:
      "Publish a clear, comprehensive privacy policy that explains data collection and use practices",
    consent_management:
      "Implement proper consent management mechanisms to collect, record, and manage user consent",
    dsar_process:
      "Establish a formal process to handle Data Subject Access Requests within regulatory timelines",
    data_deletion:
      "Ensure technical capability to fulfill data deletion (right to erasure) requests",
    breach_notification:
      "Develop and test a data breach notification process with defined roles and timelines",
    pia_process: "Conduct Privacy Impact Assessments for new projects involving personal data",
    cross_border:
      "Implement safeguards for cross-border data transfers (SCCs, adequacy decisions, or binding rules)",
    privacy_training:
      "Provide regular privacy awareness training for all employees handling personal data",
    consent_mechanisms:
      "Implement comprehensive consent mechanisms covering cookies, marketing, and data processing with granular user control",
    childrens_privacy:
      "Implement age verification and parental consent mechanisms if processing data from minors",
    automated_decisions:
      "Provide transparency about automated decision-making and profiling with opt-out options where required",

    // Security Posture
    encryption_at_rest:
      "Implement encryption for data at rest to protect stored sensitive information",
    encryption_transit: "Ensure all data in transit is encrypted using TLS/SSL protocols",
    access_control: "Implement role-based access controls with least privilege principles",
    mfa: "Enable multi-factor authentication for all user and admin accounts",
    vulnerability_mgmt:
      "Establish a vulnerability management program with regular scanning and patching",
    incident_response: "Develop and regularly test an incident response plan",
    logging_monitoring: "Implement comprehensive logging and security monitoring across systems",
    backup_recovery: "Establish regular backup procedures and test disaster recovery plans",
    endpoint_protection:
      "Deploy endpoint protection (EDR/antivirus) across all devices with centralized management",
    network_segmentation:
      "Implement network segmentation to isolate sensitive systems and limit lateral movement",
    sdlc_security:
      "Integrate security practices into your software development lifecycle (secure coding, code reviews)",
    security_testing_cicd:
      "Implement automated security testing (SAST, DAST, SCA) in your CI/CD pipeline",
    change_management:
      "Establish a formal change management process with approval workflows and rollback procedures",

    // Identity & Access Management (NEW)
    privileged_access_review:
      "Conduct quarterly reviews of privileged access to identify and remove unnecessary permissions",
    joiner_mover_leaver:
      "Implement a documented joiner-mover-leaver process for access provisioning and deprovisioning",
    service_account_mgmt:
      "Establish controls for service accounts and API credentials including rotation and least privilege",
    session_management: "Enforce session timeouts and inactive session termination for all systems",
    access_logging: "Implement logging and review of all access attempts to sensitive systems",

    // Third-Party Vendor Management
    vendor_due_diligence:
      "Conduct comprehensive security due diligence before onboarding new vendors",
    vendor_security_reviews:
      "Establish regular security reviews of existing vendors to monitor ongoing risk",
    vendor_contracts:
      "Include comprehensive security and privacy requirements in all vendor contracts",
    vendor_access_mgmt:
      "Implement least privilege access controls for vendors with regular access reviews",
    subprocessor_mgmt: "Track and approve all vendor subprocessors who may access your data",
    vendor_offboarding:
      "Establish a formal vendor offboarding process including data deletion verification",

    // Integration Security
    api_security:
      "Implement comprehensive API security including OAuth, rate limiting, and monitoring",
    sso_implementation:
      "Deploy Single Sign-On (SSO) across critical systems for centralized access management",
    third_party_sdk:
      "Assess and monitor security risks of third-party SDKs and libraries in your codebase",
    webhook_security: "Secure incoming webhooks with signature verification and IP allowlisting",
    cloud_security:
      "Implement cloud security best practices with documented baselines and posture management",
    integration_monitoring:
      "Monitor third-party integration health and security events with automated alerting",

    // Operational Resilience (NEW)
    bcp_dr_testing:
      "Conduct a full business continuity and disaster recovery exercise within the last 12 months",
    incident_reporting_timeline:
      "Implement incident classification and reporting procedures meeting regulatory timelines (e.g., DORA requirements)",
    scenario_testing:
      "Conduct regular tabletop exercises and scenario testing for major incident types",
    third_party_concentration: "Assess concentration risk from critical third-party dependencies",
    recovery_objectives:
      "Define and test Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO) for critical systems",

    // Blockchain Security
    wallet_security:
      "Establish wallet security policies including access controls and backup procedures",
    smart_contract_audit:
      "Conduct regular smart contract security audits by qualified third parties",
    onchain_data:
      "Minimize personal data stored on-chain; use off-chain storage with on-chain references",
    crypto_shredding:
      "Implement crypto-shredding capabilities for blockchain data erasure compliance",
    defi_controls:
      "Establish security controls for DeFi protocol integrations including risk limits and monitoring",
    regulatory_compliance:
      "Develop blockchain-specific regulatory compliance procedures for MiCA, DORA, or relevant frameworks",
    key_custody:
      "Implement institutional-grade key custody with HSM or MPC and dual control mechanisms",
    smart_contract_change_mgmt:
      "Establish controlled deployment gates and change management for smart contracts",
    node_validator_resilience:
      "Implement redundancy and failover for blockchain nodes and validators",
    oracle_bridge_security:
      "Conduct comprehensive security assessments of any oracles or bridges used",
    aml_travel_rule: "Implement AML/KYC procedures and Travel Rule compliance for fund transfers",
    slashing_risk:
      "Establish protections against validator slashing and double-signing with monitoring",

    // Compliance Maturity
    existing_certs:
      "Consider pursuing recognized certifications (SOC 2, ISO 27001) to demonstrate compliance maturity",
    policy_framework:
      "Adopt a recognized compliance framework as your baseline for policies and procedures",
    risk_assessment: "Conduct regular risk assessments to identify and prioritize compliance gaps",
    vendor_management:
      "Establish a formal vendor security assessment process for third-party services",
    compliance_monitoring: "Implement ongoing compliance monitoring and reporting dashboards",
    audit_trail:
      "Maintain comprehensive, tamper-proof audit trails for compliance-relevant activities",
    internal_audit:
      "Establish an internal audit program to regularly assess security and privacy controls",
    regulatory_tracking:
      "Actively track regulatory changes with a formal impact assessment process",
    board_reporting:
      "Provide regular security and privacy metrics reporting to leadership and the board",
    compliance_kpis:
      "Define and track Key Performance Indicators (KPIs) for your compliance program",
  };

  // Return the mapped description or transform the question into an action item
  if (gapDescriptions[questionId]) {
    return gapDescriptions[questionId];
  }

  // Fallback: Transform question into action item
  // Remove "Do you" prefix and convert to action statement
  let actionItem = questionText
    .replace(/^Do you\s+/i, "")
    .replace(/^Have you\s+/i, "")
    .replace(/^Are you\s+/i, "")
    .replace(/^Can you\s+/i, "")
    .replace(/\?$/, "");

  // Capitalize first letter and add action prefix
  actionItem = actionItem.charAt(0).toUpperCase() + actionItem.slice(1);

  return actionItem;
}

// Calculate scores and maturity level
export function calculateQuestionnaireScore(
  responses: Record<string, any>,
  isBlockchainFocused: boolean,
): {
  overallScore: number;
  sectionScores: Record<string, number>;
  maturityLevel: string;
  gaps: string[];
  recommendations: string[];
} {
  const sectionScores: Record<string, number> = {};
  const gaps: string[] = [];
  const recommendations: string[] = [];

  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const section of questionnairesSections) {
    // Skip blockchain section if not blockchain-focused
    if (section.id === "blockchain_security" && !isBlockchainFocused) {
      continue;
    }

    let sectionScore = 0;
    let sectionMaxScore = 0;

    for (const question of section.questions) {
      // Skip blockchain-only questions if not blockchain-focused
      if (question.blockchainOnly && !isBlockchainFocused) {
        continue;
      }

      const response = responses[question.id];
      const weight = question.weight;

      if (question.type === "boolean") {
        const score = response === true || response === "yes" ? 4 : 0;
        sectionScore += score * weight;
        sectionMaxScore += 4 * weight;
      } else if (question.type === "multiple" && question.options) {
        // For multiple choice, count non-zero scored selections
        const selectedValues = Array.isArray(response) ? response : [];
        const selectedOptions = question.options.filter((o) => selectedValues.includes(o.value));
        const avgScore =
          selectedOptions.length > 0
            ? selectedOptions.reduce((sum, o) => sum + o.score, 0) / selectedOptions.length
            : 0;
        sectionScore += avgScore * weight;
        sectionMaxScore += 4 * weight;
      } else if (question.options) {
        const selectedOption = question.options.find((o) => o.value === response);
        const score = selectedOption?.score ?? 0;

        // Skip N/A responses (score -1) from calculation entirely
        if (score === -1) {
          continue;
        }

        sectionScore += score * weight;
        sectionMaxScore += 4 * weight;

        // Identify gaps (score 0 or 1 on weighted questions)
        if (score <= 1 && weight >= 2) {
          const gapDescription = getGapDescription(question.id, question.question, section.id);
          gaps.push(gapDescription);
        }
      }
    }

    const sectionPercentage =
      sectionMaxScore > 0 ? Math.round((sectionScore / sectionMaxScore) * 100) : 0;
    sectionScores[section.id] = sectionPercentage;

    totalWeightedScore += sectionScore;
    totalWeight += sectionMaxScore;
  }

  const overallScore = totalWeight > 0 ? Math.round((totalWeightedScore / totalWeight) * 100) : 0;

  // Determine maturity level
  let maturityLevel: string;
  if (overallScore >= 80) {
    maturityLevel = "optimizing";
  } else if (overallScore >= 60) {
    maturityLevel = "managed";
  } else if (overallScore >= 40) {
    maturityLevel = "defined";
  } else if (overallScore >= 20) {
    maturityLevel = "developing";
  } else {
    maturityLevel = "nascent";
  }

  // Generate recommendations based on gaps
  if (sectionScores.risk_governance !== undefined && sectionScores.risk_governance < 50) {
    recommendations.push(
      "Establish formal risk governance with regular assessments and policy ownership",
    );
  }
  if (sectionScores.data_governance < 50) {
    recommendations.push("Establish a comprehensive data inventory and classification scheme");
  }
  if (sectionScores.privacy_controls < 50) {
    recommendations.push("Implement formal DSAR handling processes and consent management");
  }
  if (sectionScores.security_posture < 50) {
    recommendations.push("Strengthen encryption and access control measures");
  }
  if (sectionScores.identity_access !== undefined && sectionScores.identity_access < 50) {
    recommendations.push("Implement privileged access reviews and joiner-mover-leaver processes");
  }
  if (
    sectionScores.operational_resilience !== undefined &&
    sectionScores.operational_resilience < 50
  ) {
    recommendations.push(
      "Conduct BC/DR testing and establish incident reporting procedures aligned with DORA",
    );
  }
  if (sectionScores.blockchain_security !== undefined && sectionScores.blockchain_security < 50) {
    recommendations.push("Implement crypto-shredding and enhance smart contract security");
  }
  if (sectionScores.compliance_maturity < 50) {
    recommendations.push("Consider pursuing SOC 2 or ISO 27001 certification");
  }

  // Add specific recommendations based on low scores
  if (gaps.length > 5) {
    recommendations.push("Prioritize addressing critical privacy and security gaps identified");
  }

  return {
    overallScore,
    sectionScores,
    maturityLevel,
    gaps: gaps.slice(0, 10), // Top 10 gaps
    recommendations,
  };
}

// Get total question count (general vs blockchain)
export function getQuestionCount(isBlockchainFocused: boolean): number {
  return questionnairesSections.reduce((count, section) => {
    if (section.id === "blockchain_security" && !isBlockchainFocused) {
      return count;
    }
    return count + section.questions.filter((q) => !q.blockchainOnly || isBlockchainFocused).length;
  }, 0);
}
