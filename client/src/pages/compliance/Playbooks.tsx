import { useState, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  Clock,
  CheckCircle,
  Search,
  FileText,
  Shield,
  Wrench,
  ClipboardCheck,
  Users,
  FileCheck,
  ChevronRight,
  Lightbulb,
  Link2,
  ExternalLink,
  Target,
  AlertTriangle,
  Wallet,
  Globe,
  Scale,
  Coins,
  Image,
  Map,
  Lock,
  ArrowRightLeft,
  Building2,
  Zap,
  Play,
  Database,
  Vote,
  Layers,
  Fingerprint,
  ArrowUpCircle,
  Droplet,
  Activity,
  ShieldAlert,
  Car,
  Heart,
  Baby,
  Bot,
  Brain,
} from "lucide-react";

type PlaybookCategory = 
  | "audit-prep"
  | "evidence-collection"
  | "control-implementation"
  | "remediation"
  | "interview-prep"
  | "documentation"
  | "ai-governance";

type DifficultyLevel = "beginner" | "intermediate" | "advanced";

interface PlaybookStep {
  id: string;
  title: string;
  description: string;
  checklistItems: string[];
  tips?: string[];
  resources?: { name: string; url: string }[];
  platformLinks?: { name: string; path: string }[];
}

interface Playbook {
  id: string;
  name: string;
  description: string;
  category: PlaybookCategory;
  estimatedTime: string;
  difficulty: DifficultyLevel;
  frameworks: string[];
  businessTypes: string[];
  steps: PlaybookStep[];
  icon: typeof Shield;
}

const categoryConfig: Record<PlaybookCategory, { name: string; icon: typeof Shield; color: string; description: string }> = {
  "audit-prep": {
    name: "Audit Prep",
    icon: ClipboardCheck,
    color: "text-blue-500",
    description: "Interview preparation, documentation review",
  },
  "evidence-collection": {
    name: "Evidence Collection",
    icon: FileCheck,
    color: "text-green-500",
    description: "Automated evidence gathering, artifact management",
  },
  "control-implementation": {
    name: "Control Implementation",
    icon: Shield,
    color: "text-purple-500",
    description: "Crypto-shredding, smart contract controls",
  },
  "remediation": {
    name: "Remediation",
    icon: Wrench,
    color: "text-orange-500",
    description: "Gap closure, control fixes",
  },
  "interview-prep": {
    name: "Interview Prep",
    icon: Users,
    color: "text-pink-500",
    description: "Auditor Q&A, mock interviews",
  },
  "documentation": {
    name: "Documentation",
    icon: FileText,
    color: "text-teal-500",
    description: "Policy writing, procedure documentation",
  },
  "ai-governance": {
    name: "AI Governance",
    icon: Bot,
    color: "text-purple-500",
    description: "AI risk management, ethics, and compliance",
  },
};

const difficultyColors: Record<DifficultyLevel, string> = {
  beginner: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  intermediate: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  advanced: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
};

const playbooks: Playbook[] = [
  {
    id: "soc2-auditor-interview",
    name: "Prepare for SOC 2 Auditor Interview",
    description: "Complete guide to acing your SOC 2 auditor interview with confidence. Covers common questions, evidence requirements, and best practices.",
    category: "interview-prep",
    estimatedTime: "3-4 hours",
    difficulty: "intermediate",
    frameworks: ["SOC 2", "SOC 1"],
    businessTypes: ["SaaS", "FinTech", "Enterprise"],
    icon: Users,
    steps: [
      {
        id: "step-1",
        title: "Review Trust Service Criteria",
        description: "Familiarize yourself with the five trust service criteria: Security, Availability, Processing Integrity, Confidentiality, and Privacy.",
        checklistItems: [
          "Read through SOC 2 trust service criteria documentation",
          "Identify which criteria apply to your organization",
          "Map existing controls to each criterion",
          "Note any gaps or areas needing clarification",
        ],
        tips: [
          "Focus on Security first as it's always required",
          "Keep a matrix of criteria vs. your controls",
        ],
        platformLinks: [
          { name: "Privacy Controls Dashboard", path: "/privacy-controls" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
      {
        id: "step-2",
        title: "Gather Evidence Documentation",
        description: "Collect and organize all evidence that demonstrates control effectiveness.",
        checklistItems: [
          "Compile access control logs and reviews",
          "Gather change management records",
          "Document incident response procedures",
          "Prepare security training records",
          "Collect vendor management documentation",
        ],
        tips: [
          "Use timestamps to show continuous compliance",
          "Organize evidence by control category",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
          { name: "Audit Center", path: "/audit-center" },
        ],
      },
      {
        id: "step-3",
        title: "Practice Common Interview Questions",
        description: "Prepare answers for frequently asked auditor questions about your security practices.",
        checklistItems: [
          "How do you handle access provisioning and deprovisioning?",
          "Describe your change management process",
          "How do you monitor for security incidents?",
          "What is your data retention policy?",
          "How do you manage third-party vendors?",
        ],
        tips: [
          "Use specific examples from your organization",
          "Reference documented policies and procedures",
        ],
        resources: [
          { name: "SOC 2 Audit Guide", url: "/guides" },
        ],
      },
      {
        id: "step-4",
        title: "Conduct Mock Interview",
        description: "Run through a practice session with a colleague or compliance team member.",
        checklistItems: [
          "Schedule 2-hour mock session",
          "Assign someone to play auditor role",
          "Practice with actual evidence samples",
          "Record areas needing improvement",
          "Refine answers based on feedback",
        ],
        platformLinks: [
          { name: "Training Platform", path: "/training" },
        ],
      },
    ],
  },
  {
    id: "crypto-shredding-gdpr",
    name: "Implement Crypto-Shredding for GDPR",
    description: "Step-by-step guide to implementing cryptographic erasure to comply with GDPR's right to erasure requirements for blockchain data.",
    category: "control-implementation",
    estimatedTime: "6-8 hours",
    difficulty: "advanced",
    frameworks: ["GDPR", "ISO 27701"],
    businessTypes: ["DeFi", "Blockchain", "Crypto Exchange"],
    icon: Lock,
    steps: [
      {
        id: "step-1",
        title: "Assess Current Data Architecture",
        description: "Map all personal data storage locations and identify data requiring crypto-shredding capabilities.",
        checklistItems: [
          "Inventory all personal data storage locations",
          "Identify on-chain vs off-chain data",
          "Map wallet addresses to user identities",
          "Document encryption methods currently in use",
          "Identify data subject to right of erasure",
        ],
        tips: [
          "Focus on linkability data first",
          "Consider pseudonymized data that can be re-identified",
        ],
        platformLinks: [
          { name: "Data Inventory", path: "/data-inventory" },
          { name: "Crypto Shredding", path: "/crypto-shredding" },
        ],
      },
      {
        id: "step-2",
        title: "Design Key Management System",
        description: "Establish a robust key management infrastructure for individual encryption keys.",
        checklistItems: [
          "Select appropriate encryption algorithm (AES-256 recommended)",
          "Design per-user or per-record key structure",
          "Implement secure key storage (HSM recommended)",
          "Create key rotation procedures",
          "Document key lifecycle management",
        ],
        tips: [
          "Use cloud HSM for scalability",
          "Consider key escrow for recovery scenarios",
        ],
        platformLinks: [
          { name: "KMS Management", path: "/settings" },
        ],
      },
      {
        id: "step-3",
        title: "Implement Encryption Layer",
        description: "Deploy encryption at the application layer to enable selective data destruction.",
        checklistItems: [
          "Encrypt personal data before storage",
          "Store encryption keys separately from data",
          "Implement key-to-user mapping",
          "Test encryption/decryption workflows",
          "Verify performance impact",
        ],
        resources: [
          { name: "NIST Cryptographic Guidelines", url: "https://csrc.nist.gov/publications" },
        ],
      },
      {
        id: "step-4",
        title: "Create Shredding Procedures",
        description: "Develop and document the process for destroying encryption keys upon erasure request.",
        checklistItems: [
          "Define key destruction workflow",
          "Implement DSAR integration for erasure requests",
          "Create audit logging for key destruction",
          "Establish verification procedures",
          "Document recovery prevention measures",
        ],
        platformLinks: [
          { name: "DSAR Management", path: "/dsar" },
          { name: "Audit Log", path: "/audit-log" },
        ],
      },
      {
        id: "step-5",
        title: "Test and Validate",
        description: "Thoroughly test the crypto-shredding implementation to ensure complete erasure.",
        checklistItems: [
          "Conduct end-to-end erasure tests",
          "Verify data is unrecoverable after key destruction",
          "Test with various data types and volumes",
          "Document test results",
          "Obtain sign-off from DPO",
        ],
      },
    ],
  },
  {
    id: "smart-contract-security",
    name: "Smart Contract Security Assessment",
    description: "Comprehensive security review process for smart contracts, covering common vulnerabilities and audit preparation.",
    category: "audit-prep",
    estimatedTime: "8-12 hours",
    difficulty: "advanced",
    frameworks: ["SOC 2", "ISO 27001", "NIST CSF"],
    businessTypes: ["DeFi", "NFT", "DAO", "Token Issuer"],
    icon: Shield,
    steps: [
      {
        id: "step-1",
        title: "Static Code Analysis",
        description: "Run automated security scanning tools on smart contract code.",
        checklistItems: [
          "Run Slither static analyzer",
          "Execute Mythril security analysis",
          "Review Solhint linting results",
          "Check for common vulnerability patterns",
          "Document all findings",
        ],
        tips: [
          "Use multiple tools for comprehensive coverage",
          "False positives are common - manual verification required",
        ],
        platformLinks: [
          { name: "Smart Contract Audit", path: "/smart-contract-audit" },
        ],
      },
      {
        id: "step-2",
        title: "Manual Code Review",
        description: "Perform detailed manual review of contract logic and security.",
        checklistItems: [
          "Review access control mechanisms",
          "Check for reentrancy vulnerabilities",
          "Verify integer overflow/underflow protection",
          "Assess oracle manipulation risks",
          "Review upgrade mechanisms",
          "Check emergency pause functionality",
        ],
      },
      {
        id: "step-3",
        title: "Economic Security Analysis",
        description: "Evaluate economic attack vectors and tokenomics security.",
        checklistItems: [
          "Analyze flash loan attack surfaces",
          "Review price oracle dependencies",
          "Assess liquidity manipulation risks",
          "Check governance attack vectors",
          "Evaluate MEV exposure",
        ],
        platformLinks: [
          { name: "Flash Loan Risk", path: "/flash-loan-risk" },
          { name: "MEV Protection", path: "/mev-protection" },
        ],
      },
      {
        id: "step-4",
        title: "Prepare Audit Documentation",
        description: "Compile comprehensive documentation for external audit.",
        checklistItems: [
          "Create system architecture diagram",
          "Document all external dependencies",
          "Prepare test coverage report",
          "List known issues and mitigations",
          "Compile deployment procedures",
        ],
      },
    ],
  },
  {
    id: "defi-evidence-collection",
    name: "Evidence Collection for DeFi Protocols",
    description: "Automated and manual evidence gathering processes tailored for decentralized finance protocols.",
    category: "evidence-collection",
    estimatedTime: "4-6 hours",
    difficulty: "intermediate",
    frameworks: ["SOC 2", "MiCA", "Travel Rule"],
    businessTypes: ["DeFi", "DEX", "Lending Protocol"],
    icon: FileCheck,
    steps: [
      {
        id: "step-1",
        title: "Set Up Evidence Automation",
        description: "Configure automated evidence collection from blockchain and off-chain sources.",
        checklistItems: [
          "Connect blockchain explorers to evidence system",
          "Set up transaction monitoring feeds",
          "Configure smart contract event logging",
          "Establish governance proposal tracking",
          "Enable audit log aggregation",
        ],
        platformLinks: [
          { name: "Evidence Automation", path: "/evidence-automation" },
          { name: "Vendor Third-Party Risk", path: "/vendor-management?tab=third-party" },
        ],
      },
      {
        id: "step-2",
        title: "Collect On-Chain Evidence",
        description: "Gather and organize evidence from blockchain transactions and events.",
        checklistItems: [
          "Export transaction histories",
          "Document governance votes and outcomes",
          "Capture smart contract upgrades",
          "Record treasury movements",
          "Save liquidity pool snapshots",
        ],
      },
      {
        id: "step-3",
        title: "Organize Off-Chain Evidence",
        description: "Collect supporting documentation from off-chain systems.",
        checklistItems: [
          "Gather team access reviews",
          "Document deployment procedures",
          "Collect incident response records",
          "Compile security audit reports",
          "Archive community communications",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
      {
        id: "step-4",
        title: "Create Evidence Packages",
        description: "Bundle evidence into organized packages for auditor review.",
        checklistItems: [
          "Categorize evidence by control objective",
          "Add timestamps and chain of custody",
          "Include verification hashes",
          "Create summary index",
          "Export in auditor-friendly format",
        ],
      },
    ],
  },
  {
    id: "dao-governance-documentation",
    name: "DAO Governance Documentation",
    description: "Complete guide to documenting DAO governance structures, voting mechanisms, and decision-making processes.",
    category: "documentation",
    estimatedTime: "5-7 hours",
    difficulty: "intermediate",
    frameworks: ["MiCA", "SEC Guidelines"],
    businessTypes: ["DAO", "Protocol", "DeFi"],
    icon: FileText,
    steps: [
      {
        id: "step-1",
        title: "Document Governance Framework",
        description: "Create comprehensive documentation of governance structure and principles.",
        checklistItems: [
          "Define governance token mechanics",
          "Document voting power distribution",
          "Establish proposal lifecycle",
          "Define quorum requirements",
          "Document multi-sig authorities",
        ],
        platformLinks: [
          { name: "DAO Governance", path: "/dao-governance" },
        ],
      },
      {
        id: "step-2",
        title: "Create Proposal Templates",
        description: "Develop standardized templates for different proposal types.",
        checklistItems: [
          "Create treasury request template",
          "Develop protocol upgrade template",
          "Design parameter change template",
          "Build emergency action template",
          "Add required disclosure sections",
        ],
      },
      {
        id: "step-3",
        title: "Document Decision History",
        description: "Maintain records of all governance decisions and outcomes.",
        checklistItems: [
          "Archive all passed proposals",
          "Record voting participation rates",
          "Document implementation timelines",
          "Track proposal success rates",
          "Note any contentious decisions",
        ],
      },
      {
        id: "step-4",
        title: "Establish Transparency Reports",
        description: "Create regular governance transparency reporting.",
        checklistItems: [
          "Define reporting frequency",
          "Include treasury movements",
          "Report on delegation changes",
          "Summarize key decisions",
          "Publish on decentralized storage",
        ],
        platformLinks: [
          { name: "Reports", path: "/reports" },
        ],
      },
    ],
  },
  {
    id: "mica-whitepaper-prep",
    name: "MiCA Whitepaper Preparation",
    description: "Guide to preparing a compliant crypto-asset whitepaper meeting EU MiCA requirements.",
    category: "documentation",
    estimatedTime: "10-15 hours",
    difficulty: "advanced",
    frameworks: ["MiCA", "EU Regulations"],
    businessTypes: ["Token Issuer", "Stablecoin", "Crypto Exchange"],
    icon: FileText,
    steps: [
      {
        id: "step-1",
        title: "Understand MiCA Requirements",
        description: "Review mandatory whitepaper content requirements under MiCA.",
        checklistItems: [
          "Review Article 6 whitepaper requirements",
          "Identify crypto-asset classification",
          "Understand liability provisions",
          "Note mandatory disclosures",
          "Check format requirements",
        ],
        platformLinks: [
          { name: "MiCA & DORA Compliance", path: "/mica-dora" },
        ],
      },
      {
        id: "step-2",
        title: "Draft Core Sections",
        description: "Write required whitepaper sections with accurate disclosures.",
        checklistItems: [
          "Executive summary with risk warnings",
          "Detailed issuer information",
          "Project description and roadmap",
          "Token economics and distribution",
          "Technology architecture overview",
          "Rights and obligations of holders",
        ],
      },
      {
        id: "step-3",
        title: "Complete Risk Disclosures",
        description: "Prepare comprehensive risk disclosure section.",
        checklistItems: [
          "Technology and security risks",
          "Market and liquidity risks",
          "Regulatory and legal risks",
          "Operational risks",
          "Environmental considerations",
        ],
        tips: [
          "Be specific about risks, not generic",
          "Reference similar asset class performance",
        ],
      },
      {
        id: "step-4",
        title: "Legal Review and Filing",
        description: "Prepare for regulatory notification and publication.",
        checklistItems: [
          "Obtain legal counsel review",
          "Prepare NCA notification",
          "Set up public accessibility",
          "Plan update procedures",
          "Document version control",
        ],
      },
    ],
  },
  {
    id: "travel-rule-implementation",
    name: "Travel Rule Implementation Guide",
    description: "Complete implementation guide for FATF Travel Rule compliance in crypto transactions.",
    category: "control-implementation",
    estimatedTime: "8-10 hours",
    difficulty: "advanced",
    frameworks: ["FATF Travel Rule", "MiCA", "FinCEN"],
    businessTypes: ["VASP", "Crypto Exchange", "Custodian"],
    icon: ArrowRightLeft,
    steps: [
      {
        id: "step-1",
        title: "Assess Applicability",
        description: "Determine Travel Rule applicability thresholds and counterparty types.",
        checklistItems: [
          "Identify applicable transaction thresholds",
          "Map jurisdictional requirements",
          "Categorize counterparty types (VASP, private wallet)",
          "Define sunrise period handling",
          "Document regulatory expectations",
        ],
        platformLinks: [
          { name: "Travel Rule Gateway", path: "/travel-rule" },
        ],
      },
      {
        id: "step-2",
        title: "Select Travel Rule Protocol",
        description: "Choose and integrate with a Travel Rule messaging protocol.",
        checklistItems: [
          "Evaluate TRUST, Sygna Bridge, Notabene",
          "Assess protocol coverage and adoption",
          "Review integration requirements",
          "Check counterparty network reach",
          "Plan for multiple protocol support",
        ],
      },
      {
        id: "step-3",
        title: "Implement Data Collection",
        description: "Set up required data collection for originator and beneficiary information.",
        checklistItems: [
          "Collect originator name and address",
          "Gather beneficiary name",
          "Implement wallet ownership verification",
          "Store transaction references",
          "Enable data formatting for protocols",
        ],
      },
      {
        id: "step-4",
        title: "Establish Screening Procedures",
        description: "Implement sanctions screening and risk assessment processes.",
        checklistItems: [
          "Integrate sanctions screening",
          "Set up counterparty due diligence",
          "Define risk scoring thresholds",
          "Create reject/hold procedures",
          "Document escalation processes",
        ],
        platformLinks: [
          { name: "VASP Consortium", path: "/consortium" },
        ],
      },
    ],
  },
  {
    id: "stablecoin-reserve-audit",
    name: "Stablecoin Reserve Audit Prep",
    description: "Preparation guide for stablecoin reserve attestations and proof of reserves.",
    category: "audit-prep",
    estimatedTime: "6-8 hours",
    difficulty: "advanced",
    frameworks: ["MiCA", "NYDFS", "SOC 1"],
    businessTypes: ["Stablecoin Issuer", "Payment Token"],
    icon: Coins,
    steps: [
      {
        id: "step-1",
        title: "Organize Reserve Documentation",
        description: "Prepare comprehensive documentation of reserve assets.",
        checklistItems: [
          "Compile custody agreements",
          "Document reserve asset composition",
          "Prepare bank statements",
          "Gather investment policy documents",
          "Create asset allocation summary",
        ],
        platformLinks: [
          { name: "Stablecoin Reserves", path: "/stablecoin-reserves" },
          { name: "Proof of Reserves", path: "/proof-of-reserves" },
        ],
      },
      {
        id: "step-2",
        title: "Prepare Liability Calculations",
        description: "Document total token supply and redemption obligations.",
        checklistItems: [
          "Calculate total tokens in circulation",
          "Document mint/burn history",
          "Identify excluded tokens (treasury, locked)",
          "Reconcile on-chain vs off-chain records",
          "Prepare circulation snapshot",
        ],
      },
      {
        id: "step-3",
        title: "Set Up Real-Time Monitoring",
        description: "Implement continuous reserve monitoring and reporting.",
        checklistItems: [
          "Configure reserve balance feeds",
          "Set up collateralization alerts",
          "Enable daily reconciliation",
          "Create public dashboard data feeds",
          "Document monitoring procedures",
        ],
      },
      {
        id: "step-4",
        title: "Coordinate with Auditor",
        description: "Prepare for and facilitate the attestation engagement.",
        checklistItems: [
          "Schedule engagement timeline",
          "Provide system access to auditor",
          "Prepare management representations",
          "Coordinate timing with token supply snapshot",
          "Plan public disclosure",
        ],
      },
    ],
  },
  {
    id: "nft-privacy-controls",
    name: "NFT Marketplace Privacy Controls",
    description: "Implementing privacy-compliant practices for NFT marketplace operations.",
    category: "control-implementation",
    estimatedTime: "5-6 hours",
    difficulty: "intermediate",
    frameworks: ["GDPR", "CCPA", "COPPA"],
    businessTypes: ["NFT Marketplace", "Digital Art Platform", "Gaming"],
    icon: Image,
    steps: [
      {
        id: "step-1",
        title: "Map Personal Data in NFT Operations",
        description: "Identify all personal data collected and processed in NFT transactions.",
        checklistItems: [
          "Map creator registration data",
          "Document buyer account information",
          "Identify transaction metadata",
          "Assess wallet address linkability",
          "Review creator royalty data",
        ],
        platformLinks: [
          { name: "NFT Compliance", path: "/nft-compliance" },
          { name: "Data Inventory", path: "/data-inventory" },
        ],
      },
      {
        id: "step-2",
        title: "Implement Consent Management",
        description: "Deploy appropriate consent collection for NFT-related processing.",
        checklistItems: [
          "Create marketplace privacy policy",
          "Implement cookie consent banner",
          "Deploy marketing consent collection",
          "Enable consent preference center",
          "Document consent records",
        ],
        platformLinks: [
          { name: "Consent Management", path: "/consent-hub?tab=records" },
        ],
      },
      {
        id: "step-3",
        title: "Address On-Chain Privacy",
        description: "Implement controls for publicly visible blockchain data.",
        checklistItems: [
          "Minimize on-chain personal data",
          "Use pseudonymous identifiers",
          "Implement off-chain metadata storage",
          "Deploy IPFS pinning controls",
          "Create transparency disclosures",
        ],
      },
      {
        id: "step-4",
        title: "Handle DSAR for NFT Data",
        description: "Develop procedures for data subject requests involving NFTs.",
        checklistItems: [
          "Create NFT-specific DSAR procedures",
          "Address immutability disclosures",
          "Implement off-chain deletion",
          "Document limitations clearly",
          "Train support team",
        ],
        platformLinks: [
          { name: "DSAR Management", path: "/dsar" },
        ],
      },
    ],
  },
  {
    id: "on-chain-data-mapping",
    name: "On-Chain Data Mapping",
    description: "Comprehensive process for mapping and classifying data stored on blockchain networks.",
    category: "evidence-collection",
    estimatedTime: "6-8 hours",
    difficulty: "intermediate",
    frameworks: ["GDPR", "ISO 27701", "CCPA"],
    businessTypes: ["DeFi", "Blockchain", "NFT", "DAO"],
    icon: Map,
    steps: [
      {
        id: "step-1",
        title: "Inventory Smart Contracts",
        description: "Create complete inventory of deployed smart contracts and their data.",
        checklistItems: [
          "List all deployed contracts",
          "Document contract purposes",
          "Map storage variables",
          "Identify event emissions",
          "Note upgrade patterns",
        ],
        platformLinks: [
          { name: "Chain Integrations", path: "/chain-integrations" },
        ],
      },
      {
        id: "step-2",
        title: "Classify On-Chain Data",
        description: "Apply data classification to all on-chain information.",
        checklistItems: [
          "Identify directly personal data",
          "Map pseudonymous data elements",
          "Classify public vs restricted data",
          "Assess re-identification risks",
          "Document data sensitivity levels",
        ],
        platformLinks: [
          { name: "Data Inventory", path: "/data-inventory" },
        ],
      },
      {
        id: "step-3",
        title: "Map Data Flows",
        description: "Document how data moves between on-chain and off-chain systems.",
        checklistItems: [
          "Diagram data input sources",
          "Map oracle data flows",
          "Document indexer pipelines",
          "Identify frontend integrations",
          "Note third-party data sharing",
        ],
      },
      {
        id: "step-4",
        title: "Document Retention Realities",
        description: "Address blockchain immutability in data retention documentation.",
        checklistItems: [
          "Acknowledge permanent storage",
          "Document accessibility controls",
          "Note layer 2 pruning options",
          "Address privacy enhancement plans",
          "Create transparency statements",
        ],
      },
    ],
  },
  {
    id: "wallet-custody-controls",
    name: "Wallet Custody Controls",
    description: "Implementing and documenting custody controls for managing crypto wallets.",
    category: "control-implementation",
    estimatedTime: "5-7 hours",
    difficulty: "advanced",
    frameworks: ["SOC 2", "ISO 27001", "MiCA"],
    businessTypes: ["Custodian", "Exchange", "DeFi", "VASP"],
    icon: Wallet,
    steps: [
      {
        id: "step-1",
        title: "Define Key Management Policies",
        description: "Establish comprehensive policies for cryptographic key management.",
        checklistItems: [
          "Define key generation procedures",
          "Establish access control matrix",
          "Document key storage requirements",
          "Create backup and recovery procedures",
          "Define key rotation schedule",
        ],
        platformLinks: [
          { name: "KMS Management", path: "/settings" },
        ],
      },
      {
        id: "step-2",
        title: "Implement Multi-Signature Controls",
        description: "Deploy multi-sig requirements for high-value operations.",
        checklistItems: [
          "Define threshold requirements",
          "Assign signatory roles",
          "Implement time-locks",
          "Create approval workflows",
          "Document emergency procedures",
        ],
      },
      {
        id: "step-3",
        title: "Deploy Monitoring and Alerting",
        description: "Set up real-time monitoring for wallet security.",
        checklistItems: [
          "Configure transaction monitoring",
          "Set value threshold alerts",
          "Enable unusual activity detection",
          "Implement velocity controls",
          "Create incident response triggers",
        ],
        platformLinks: [
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
        ],
      },
      {
        id: "step-4",
        title: "Document and Test Controls",
        description: "Create comprehensive documentation and validate controls.",
        checklistItems: [
          "Write custody control procedures",
          "Conduct tabletop exercises",
          "Test recovery procedures",
          "Validate segregation of duties",
          "Obtain control attestation",
        ],
        platformLinks: [
          { name: "Privacy Controls", path: "/privacy-controls" },
        ],
      },
    ],
  },
  {
    id: "cross-border-transfer-assessment",
    name: "Cross-Border Transfer Assessment",
    description: "Evaluating and documenting lawful mechanisms for international data transfers.",
    category: "remediation",
    estimatedTime: "4-6 hours",
    difficulty: "intermediate",
    frameworks: ["GDPR", "SCCs", "UK Adequacy"],
    businessTypes: ["Global", "SaaS", "FinTech", "Crypto Exchange"],
    icon: Globe,
    steps: [
      {
        id: "step-1",
        title: "Map International Data Flows",
        description: "Identify all cross-border personal data transfers.",
        checklistItems: [
          "Inventory data export destinations",
          "Identify data importers",
          "Document transfer purposes",
          "Map data types transferred",
          "Note frequency and volume",
        ],
        platformLinks: [
          { name: "Cross-Border Transfers", path: "/cross-border-transfers" },
          { name: "Transfer Impact Assessment", path: "/transfer-impact-assessment" },
        ],
      },
      {
        id: "step-2",
        title: "Assess Transfer Mechanisms",
        description: "Evaluate available legal mechanisms for each transfer.",
        checklistItems: [
          "Check adequacy decisions",
          "Review existing SCCs",
          "Assess BCR applicability",
          "Consider derogations",
          "Document mechanism selection",
        ],
      },
      {
        id: "step-3",
        title: "Conduct Transfer Impact Assessment",
        description: "Evaluate third country data protection landscape.",
        checklistItems: [
          "Assess destination country laws",
          "Evaluate government access risks",
          "Document supplementary measures",
          "Consider technical safeguards",
          "Create risk mitigation plan",
        ],
        platformLinks: [
          { name: "Transfer Impact Assessment", path: "/transfer-impact-assessment" },
        ],
      },
      {
        id: "step-4",
        title: "Implement and Document",
        description: "Deploy transfer mechanisms and maintain documentation.",
        checklistItems: [
          "Execute required agreements",
          "Implement supplementary measures",
          "Update privacy notices",
          "Create transfer logs",
          "Schedule periodic reviews",
        ],
        platformLinks: [
          { name: "Policies", path: "/policies" },
        ],
      },
    ],
  },
  {
    id: "dsar-request-handling",
    name: "DSAR Request Handling",
    description: "Comprehensive guide for handling data subject access requests, from intake through response delivery.",
    category: "control-implementation",
    estimatedTime: "4-6 hours",
    difficulty: "intermediate",
    frameworks: ["GDPR", "CCPA", "LGPD", "DPDPA"],
    businessTypes: ["SaaS", "FinTech", "Crypto Exchange", "Enterprise"],
    icon: Users,
    steps: [
      {
        id: "step-1",
        title: "Request Intake and Logging",
        description: "Establish processes for receiving and documenting DSAR requests from all channels.",
        checklistItems: [
          "Set up dedicated DSAR intake channels (email, portal, form)",
          "Create standardized intake form capturing request type and scope",
          "Implement automatic acknowledgment within 24 hours",
          "Assign unique tracking number to each request",
          "Log request in central DSAR management system",
          "Set internal deadline reminders (30-day GDPR, 45-day CCPA)",
        ],
        tips: [
          "Use automation to reduce manual intake errors",
          "Train customer service team on DSAR recognition",
        ],
        platformLinks: [
          { name: "DSAR Management", path: "/dsar" },
          { name: "DSAR Portal", path: "/dsar" },
        ],
      },
      {
        id: "step-2",
        title: "Identity Verification",
        description: "Verify the identity of the requestor to prevent unauthorized data disclosure.",
        checklistItems: [
          "Define verification requirements by request type",
          "Request government ID or account verification",
          "Implement two-factor verification for sensitive requests",
          "Document verification method and evidence",
          "Handle authorized agent requests with proper documentation",
          "Escalate suspicious requests to privacy team",
        ],
        tips: [
          "Balance security with user experience",
          "Never request more data than necessary for verification",
        ],
        platformLinks: [
          { name: "Privacy Controls", path: "/privacy-controls" },
        ],
      },
      {
        id: "step-3",
        title: "Data Collection and Compilation",
        description: "Gather all relevant personal data from across systems and prepare response.",
        checklistItems: [
          "Query all systems containing personal data",
          "Include data from third-party processors",
          "Compile wallet-associated transaction data",
          "Redact third-party personal data from response",
          "Format data in machine-readable format",
          "Review compiled data for completeness and accuracy",
        ],
        tips: [
          "Maintain data inventory to expedite collection",
          "Use automated data discovery tools where possible",
        ],
        platformLinks: [
          { name: "Data Inventory", path: "/data-inventory" },
          { name: "Data Discovery", path: "/data-discovery" },
        ],
      },
      {
        id: "step-4",
        title: "Response Generation and Delivery",
        description: "Prepare and securely deliver the DSAR response to the data subject.",
        checklistItems: [
          "Generate response using approved templates",
          "Include explanation of data sources and processing",
          "Document any exemptions or limitations applied",
          "Provide secure delivery mechanism (encrypted portal)",
          "Obtain delivery confirmation",
          "Archive complete request record with evidence",
        ],
        tips: [
          "Use plain language in response explanations",
          "Track response times for compliance metrics",
        ],
        platformLinks: [
          { name: "Reports", path: "/reports" },
          { name: "Audit Log", path: "/audit-log" },
        ],
      },
    ],
  },
  {
    id: "data-breach-response",
    name: "Data Breach Response",
    description: "Incident response procedures for data breaches, covering assessment through post-incident review.",
    category: "remediation",
    estimatedTime: "8-12 hours",
    difficulty: "advanced",
    frameworks: ["GDPR", "CCPA", "HIPAA", "NIS2"],
    businessTypes: ["DeFi", "Crypto Exchange", "Custodian", "Enterprise"],
    icon: AlertTriangle,
    steps: [
      {
        id: "step-1",
        title: "Initial Assessment and Classification",
        description: "Rapidly assess the scope and severity of the potential data breach.",
        checklistItems: [
          "Activate incident response team immediately",
          "Document initial discovery details and timeline",
          "Identify affected systems and data categories",
          "Assess number of potentially impacted individuals",
          "Classify breach severity (low/medium/high/critical)",
          "Determine if personal data or crypto assets exposed",
          "Engage forensics team if criminal activity suspected",
        ],
        tips: [
          "Time is critical - document as you investigate",
          "Preserve all logs and evidence from the start",
        ],
        platformLinks: [
          { name: "Incident Response", path: "/incident-response" },
          { name: "Breach Management", path: "/breach-management" },
        ],
      },
      {
        id: "step-2",
        title: "Containment and Eradication",
        description: "Stop the breach from spreading and eliminate the threat vector.",
        checklistItems: [
          "Isolate affected systems from network",
          "Revoke compromised credentials and API keys",
          "Block malicious IP addresses and wallets",
          "Patch exploited vulnerabilities",
          "Rotate encryption keys if necessary",
          "Implement emergency access controls",
          "Document all containment actions taken",
        ],
        tips: [
          "Balance containment speed with evidence preservation",
          "Coordinate with security team on technical response",
        ],
        platformLinks: [
          { name: "KMS Management", path: "/settings" },
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
        ],
      },
      {
        id: "step-3",
        title: "Notification and Disclosure",
        description: "Notify regulators, affected individuals, and stakeholders as required.",
        checklistItems: [
          "Assess notification requirements by jurisdiction",
          "Notify lead supervisory authority within 72 hours (GDPR)",
          "Prepare affected individual notification content",
          "Notify affected users with clear remediation steps",
          "Inform law enforcement if required",
          "Issue public disclosure if legally required",
          "Document all notifications and delivery confirmations",
        ],
        tips: [
          "Use pre-approved notification templates",
          "Coordinate messaging with legal and PR teams",
        ],
        platformLinks: [
          { name: "Regulator Submissions", path: "/regulator-submissions" },
          { name: "Client Communications", path: "/notifications" },
        ],
        resources: [
          { name: "GDPR Breach Notification Guidelines", url: "https://edpb.europa.eu" },
        ],
      },
      {
        id: "step-4",
        title: "Post-Incident Review",
        description: "Conduct thorough review and implement preventive measures.",
        checklistItems: [
          "Complete root cause analysis",
          "Document full incident timeline and response",
          "Identify control failures and gaps",
          "Develop remediation action plan with owners",
          "Update incident response procedures",
          "Conduct lessons learned session with team",
          "Report findings to board/executive leadership",
          "Schedule follow-up audit of affected controls",
        ],
        tips: [
          "Treat post-incident review as improvement opportunity",
          "Track remediation items to completion",
        ],
        platformLinks: [
          { name: "Audit Findings", path: "/audit-findings" },
          { name: "Remediation Dashboard", path: "/remediation-dashboard" },
        ],
      },
    ],
  },
  {
    id: "kyc-aml-implementation",
    name: "KYC/AML Implementation",
    description: "Know Your Customer and Anti-Money Laundering implementation guide for compliant customer onboarding.",
    category: "control-implementation",
    estimatedTime: "10-15 hours",
    difficulty: "advanced",
    frameworks: ["FATF", "FinCEN", "MiCA", "5AMLD"],
    businessTypes: ["VASP", "Crypto Exchange", "Custodian", "DeFi"],
    icon: Building2,
    steps: [
      {
        id: "step-1",
        title: "Identity Verification Program",
        description: "Establish customer identity verification procedures and documentation requirements.",
        checklistItems: [
          "Define customer identification requirements by tier",
          "Implement document verification (ID, proof of address)",
          "Deploy biometric verification for enhanced due diligence",
          "Establish beneficial ownership identification (25% threshold)",
          "Create procedures for wallet ownership verification",
          "Implement sanctions screening at onboarding",
          "Document verification evidence retention policy",
        ],
        tips: [
          "Use tiered KYC based on transaction limits",
          "Consider privacy-preserving verification methods",
        ],
        platformLinks: [
          { name: "Client Onboarding", path: "/lifecycle/onboarding" },
          { name: "ZK Attestation", path: "/zk-attestation" },
        ],
      },
      {
        id: "step-2",
        title: "Risk Assessment Framework",
        description: "Develop customer and transaction risk scoring methodology.",
        checklistItems: [
          "Define customer risk categories (low/medium/high)",
          "Establish geographic risk factors",
          "Assess product and service risk levels",
          "Create transaction pattern risk indicators",
          "Implement automated risk scoring engine",
          "Define enhanced due diligence triggers",
          "Document risk assessment methodology",
        ],
        tips: [
          "Calibrate risk scores with historical data",
          "Review and update risk factors annually",
        ],
        platformLinks: [
          { name: "Third Party Risk", path: "/vendor-management?tab=third-party" },
          { name: "VASP Consortium", path: "/consortium" },
        ],
      },
      {
        id: "step-3",
        title: "Ongoing Monitoring",
        description: "Implement continuous transaction monitoring and periodic review processes.",
        checklistItems: [
          "Deploy real-time transaction monitoring system",
          "Configure suspicious activity detection rules",
          "Implement velocity and threshold monitoring",
          "Set up blockchain analytics integration",
          "Establish periodic customer review schedule",
          "Create PEP and sanctions rescreening process",
          "Document alert investigation procedures",
        ],
        tips: [
          "Balance false positive rate with detection coverage",
          "Use machine learning for pattern detection",
        ],
        platformLinks: [
          { name: "Blockchain Analytics", path: "/blockchain-analytics" },
          { name: "Market Abuse Surveillance", path: "/market-abuse" },
        ],
      },
      {
        id: "step-4",
        title: "Regulatory Reporting",
        description: "Establish suspicious activity reporting and regulatory filing procedures.",
        checklistItems: [
          "Create SAR/STR filing procedures and templates",
          "Define internal escalation thresholds",
          "Implement tipping-off prevention controls",
          "Establish regulatory filing timelines",
          "Create CTR procedures for large transactions",
          "Document record retention requirements (5+ years)",
          "Train compliance team on filing procedures",
          "Implement Travel Rule data collection",
        ],
        tips: [
          "Maintain confidentiality of SAR filings",
          "Track regulatory examination findings",
        ],
        platformLinks: [
          { name: "Regulator Submissions", path: "/regulator-submissions" },
          { name: "Travel Rule Gateway", path: "/travel-rule" },
        ],
        resources: [
          { name: "FinCEN SAR Filing Guide", url: "https://www.fincen.gov" },
        ],
      },
    ],
  },
  {
    id: "mev-protection-implementation",
    name: "Implement MEV Protection Controls",
    description: "Step-by-step guide to protecting your DeFi protocol from MEV extraction attacks including sandwich attacks, frontrunning, and JIT liquidity",
    category: "control-implementation",
    estimatedTime: "4-6 hours",
    difficulty: "advanced",
    frameworks: ["DeFi Security", "Smart Contract"],
    businessTypes: ["DeFi", "DEX", "AMM"],
    icon: Shield,
    steps: [
      {
        id: "step-1",
        title: "Assess MEV Exposure",
        description: "Analyze your protocol's vulnerability to various MEV extraction techniques.",
        checklistItems: [
          "Identify transaction types susceptible to frontrunning",
          "Analyze swap functions for sandwich attack vectors",
          "Review liquidity provision for JIT liquidity risks",
          "Document oracle update patterns that could be exploited",
          "Assess gas price auction vulnerabilities",
          "Map all public mempool-visible transactions",
        ],
        tips: [
          "Use MEV simulation tools like Flashbots Protect to assess exposure",
          "Review historical MEV extraction on similar protocols",
        ],
        platformLinks: [
          { name: "MEV Protection", path: "/mev-protection" },
          { name: "Smart Contract Audit", path: "/smart-contract-audit" },
        ],
      },
      {
        id: "step-2",
        title: "Integrate Private Transaction Submission",
        description: "Implement Flashbots or private mempool integration to hide transactions from MEV searchers.",
        checklistItems: [
          "Evaluate Flashbots Protect vs other private RPC options",
          "Integrate MEV-protected RPC endpoints in frontend",
          "Configure transaction bundle submission",
          "Implement fallback to public mempool with protections",
          "Test private transaction submission flow",
          "Document user guidance for MEV protection",
        ],
        tips: [
          "Consider multiple private mempool providers for redundancy",
          "Monitor Flashbots bundle inclusion rates",
        ],
        resources: [
          { name: "Flashbots Documentation", url: "https://docs.flashbots.net" },
        ],
      },
      {
        id: "step-3",
        title: "Implement Slippage and Deadline Protection",
        description: "Deploy on-chain protections against price manipulation attacks.",
        checklistItems: [
          "Implement minimum output amount parameters on swaps",
          "Add transaction deadline checks to prevent stale transactions",
          "Deploy price impact limits for large trades",
          "Create slippage tolerance configuration options",
          "Implement price bounds validation against oracles",
          "Test slippage protection under various market conditions",
        ],
        tips: [
          "Default to conservative slippage settings",
          "Provide clear user messaging about slippage protection",
        ],
        platformLinks: [
          { name: "Oracle Security", path: "/oracle-security" },
        ],
      },
      {
        id: "step-4",
        title: "Deploy Commit-Reveal Schemes",
        description: "Implement cryptographic commit-reveal patterns for sensitive operations.",
        checklistItems: [
          "Design commit-reveal workflow for price-sensitive actions",
          "Implement commitment hash storage and verification",
          "Set appropriate reveal time windows",
          "Add commitment expiration handling",
          "Deploy frontrunning-resistant auction mechanisms",
          "Test commit-reveal flow for edge cases",
        ],
        tips: [
          "Balance reveal windows between security and user experience",
          "Consider gas costs of commit-reveal vs direct transactions",
        ],
      },
      {
        id: "step-5",
        title: "Monitor and Alert on MEV Activity",
        description: "Set up ongoing monitoring to detect and respond to MEV extraction attempts.",
        checklistItems: [
          "Integrate MEV detection analytics tools",
          "Configure alerts for sandwich attack patterns",
          "Monitor for unusual transaction ordering",
          "Track frontrunning attempts against protocol transactions",
          "Create dashboards for MEV impact metrics",
          "Establish incident response for active MEV attacks",
        ],
        tips: [
          "Use on-chain analytics to quantify MEV losses",
          "Share findings with the community to improve ecosystem defenses",
        ],
        platformLinks: [
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
          { name: "Blockchain Analytics", path: "/blockchain-analytics" },
        ],
      },
    ],
  },
  {
    id: "flash-loan-safeguards",
    name: "Flash Loan Attack Prevention",
    description: "Comprehensive guide to protecting DeFi protocols from flash loan attacks through reentrancy guards, oracle checks, and access controls",
    category: "control-implementation",
    estimatedTime: "6-8 hours",
    difficulty: "advanced",
    frameworks: ["DeFi Security", "Smart Contract"],
    businessTypes: ["DeFi", "Lending", "DEX"],
    icon: Zap,
    steps: [
      {
        id: "step-1",
        title: "Identify Vulnerable Functions",
        description: "Audit smart contracts to identify functions susceptible to flash loan manipulation.",
        checklistItems: [
          "Map all functions that read external prices or balances",
          "Identify functions that can be called within a single transaction",
          "Review governance functions for flash loan voting risks",
          "Document liquidation logic dependencies on spot prices",
          "Analyze collateral valuation mechanisms",
          "Identify atomic arbitrage opportunities in protocol logic",
        ],
        tips: [
          "Assume attackers have unlimited capital for single transactions",
          "Review similar protocol exploits for attack pattern insights",
        ],
        platformLinks: [
          { name: "Flash Loan Risk", path: "/flash-loan-risk" },
          { name: "Smart Contract Audit", path: "/smart-contract-audit" },
        ],
      },
      {
        id: "step-2",
        title: "Implement Reentrancy Guards",
        description: "Deploy reentrancy protection on all state-changing functions.",
        checklistItems: [
          "Add nonReentrant modifiers to vulnerable functions",
          "Implement checks-effects-interactions pattern",
          "Use OpenZeppelin ReentrancyGuard or equivalent",
          "Review cross-function reentrancy possibilities",
          "Test reentrancy protection with attack simulations",
          "Document reentrancy guard coverage in security docs",
        ],
        tips: [
          "Apply reentrancy guards liberally rather than selectively",
          "Consider read-only reentrancy vulnerabilities in view functions",
        ],
        resources: [
          { name: "OpenZeppelin Security", url: "https://docs.openzeppelin.com/contracts/security" },
        ],
      },
      {
        id: "step-3",
        title: "Add Oracle Manipulation Checks",
        description: "Implement safeguards against price oracle manipulation within flash loan attacks.",
        checklistItems: [
          "Validate oracle prices against multiple sources",
          "Implement price deviation circuit breakers",
          "Add staleness checks on oracle data",
          "Deploy sanity bounds on acceptable price ranges",
          "Check for unusual liquidity or volume patterns",
          "Log and alert on price anomalies",
        ],
        tips: [
          "Never rely on single-source price data for critical decisions",
          "Consider oracle manipulation as part of threat modeling",
        ],
        platformLinks: [
          { name: "Oracle Security", path: "/oracle-security" },
        ],
      },
      {
        id: "step-4",
        title: "Deploy Time-Weighted Average Prices",
        description: "Use TWAP oracles to smooth price data and resist manipulation.",
        checklistItems: [
          "Integrate Uniswap V3 TWAP or equivalent oracle",
          "Configure appropriate TWAP window duration",
          "Implement TWAP for collateral valuations",
          "Use TWAP for governance token valuations",
          "Test TWAP behavior under volatile conditions",
          "Document TWAP configuration and rationale",
        ],
        tips: [
          "Longer TWAP windows increase manipulation resistance but reduce responsiveness",
          "Consider different TWAP windows for different risk levels",
        ],
      },
      {
        id: "step-5",
        title: "Test with Attack Simulations",
        description: "Validate defenses through comprehensive attack simulation testing.",
        checklistItems: [
          "Create flash loan attack test scenarios",
          "Simulate sandwich attacks on protocol functions",
          "Test oracle manipulation resistance",
          "Verify reentrancy guards under load",
          "Document test results and coverage",
          "Schedule periodic security testing cycles",
        ],
        tips: [
          "Use mainnet fork testing with real liquidity conditions",
          "Engage external auditors for attack simulation review",
        ],
        platformLinks: [
          { name: "Smart Contract Audit", path: "/smart-contract-audit" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
    ],
  },
  {
    id: "oracle-security-setup",
    name: "Oracle Security Configuration",
    description: "Guide to securing price feeds and oracle integrations with deviation thresholds, fallback mechanisms, and monitoring",
    category: "control-implementation",
    estimatedTime: "3-4 hours",
    difficulty: "intermediate",
    frameworks: ["DeFi Security"],
    businessTypes: ["DeFi", "Lending", "Derivatives"],
    icon: Database,
    steps: [
      {
        id: "step-1",
        title: "Select Oracle Providers",
        description: "Evaluate and select appropriate oracle providers for your protocol's needs.",
        checklistItems: [
          "Evaluate Chainlink, Pyth, Redstone, and other providers",
          "Assess price feed coverage for required assets",
          "Review oracle update frequency and gas costs",
          "Verify oracle decentralization and node distribution",
          "Check historical uptime and reliability metrics",
          "Document oracle provider selection rationale",
        ],
        tips: [
          "Prefer oracles with proven track records and security audits",
          "Consider cost vs frequency tradeoffs for your use case",
        ],
        platformLinks: [
          { name: "Oracle Security", path: "/oracle-security" },
          { name: "Chain Integrations", path: "/chain-integrations" },
        ],
      },
      {
        id: "step-2",
        title: "Configure Deviation Thresholds",
        description: "Set appropriate price deviation thresholds to detect manipulation.",
        checklistItems: [
          "Define acceptable price deviation percentages",
          "Implement deviation checks between oracle updates",
          "Configure cross-oracle deviation comparisons",
          "Set volatility-adjusted thresholds per asset",
          "Create circuit breaker triggers for extreme deviations",
          "Document threshold configuration and rationale",
        ],
        tips: [
          "Calibrate thresholds based on historical volatility data",
          "Lower thresholds for stablecoins vs volatile assets",
        ],
      },
      {
        id: "step-3",
        title: "Implement Fallback Sources",
        description: "Configure backup oracle sources and graceful degradation.",
        checklistItems: [
          "Integrate secondary oracle providers",
          "Define fallback priority and switching logic",
          "Implement TWAP as emergency fallback",
          "Create manual override procedures for emergencies",
          "Test failover scenarios thoroughly",
          "Document fallback procedures for operators",
        ],
        tips: [
          "Ensure fallback sources have independent failure modes",
          "Practice failover procedures regularly",
        ],
        platformLinks: [
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
        ],
      },
      {
        id: "step-4",
        title: "Set Up Monitoring and Alerts",
        description: "Deploy comprehensive monitoring for oracle health and security.",
        checklistItems: [
          "Monitor oracle staleness and heartbeat",
          "Alert on price deviation anomalies",
          "Track oracle gas costs and update frequency",
          "Monitor for oracle front-running patterns",
          "Create dashboards for oracle health metrics",
          "Establish on-call procedures for oracle incidents",
        ],
        tips: [
          "Set up PagerDuty or similar for critical alerts",
          "Review oracle incidents across the ecosystem for lessons",
        ],
        platformLinks: [
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
          { name: "Blockchain Analytics", path: "/blockchain-analytics" },
        ],
      },
    ],
  },
  {
    id: "governance-attacks-prevention",
    name: "DAO Governance Attack Prevention",
    description: "Protect your DAO from governance attacks including flash loan voting, vote buying, and quorum manipulation",
    category: "control-implementation",
    estimatedTime: "4-5 hours",
    difficulty: "advanced",
    frameworks: ["DAO Governance", "DeFi Security"],
    businessTypes: ["DAO", "DeFi"],
    icon: Vote,
    steps: [
      {
        id: "step-1",
        title: "Implement Voting Delays",
        description: "Configure time delays to prevent flash loan-based voting attacks.",
        checklistItems: [
          "Set voting delay period after proposal creation",
          "Implement timelock on proposal execution",
          "Configure minimum voting period duration",
          "Add cool-down period between proposals from same address",
          "Document delay parameters and security rationale",
          "Test delay mechanisms under various scenarios",
        ],
        tips: [
          "Longer delays increase security but reduce governance agility",
          "Consider emergency proposal paths for critical situations",
        ],
        platformLinks: [
          { name: "DAO Governance", path: "/dao-governance" },
          { name: "Governance Attacks", path: "/governance-attacks" },
        ],
      },
      {
        id: "step-2",
        title: "Configure Snapshot Voting",
        description: "Use historical token snapshots to determine voting power.",
        checklistItems: [
          "Implement block-based voting power snapshots",
          "Set snapshot timing before proposal creation",
          "Configure snapshot parameters in governance contracts",
          "Prevent voting power transfers after snapshot",
          "Test snapshot accuracy and edge cases",
          "Document snapshot mechanism for token holders",
        ],
        tips: [
          "Snapshot at proposal creation time prevents just-in-time token acquisition",
          "Consider multiple snapshots for long voting periods",
        ],
      },
      {
        id: "step-3",
        title: "Add Vote Escrow Mechanisms",
        description: "Implement vote locking to align long-term incentives and prevent flash attacks.",
        checklistItems: [
          "Design vote escrow tokenomics (veToken model)",
          "Implement time-weighted voting power",
          "Configure lock duration tiers and multipliers",
          "Add delegation with escrow requirements",
          "Prevent voting with borrowed or flash-loaned tokens",
          "Document escrow mechanism for governance participants",
        ],
        tips: [
          "Curve's veToken model is a proven pattern",
          "Balance lock requirements with participation accessibility",
        ],
        platformLinks: [
          { name: "DAO Governance", path: "/dao-governance" },
        ],
        resources: [
          { name: "veToken Model Analysis", url: "https://curve.fi/governance" },
        ],
      },
      {
        id: "step-4",
        title: "Configure Quorum Requirements",
        description: "Set appropriate quorum thresholds to prevent minority attacks.",
        checklistItems: [
          "Define minimum quorum percentage for proposals",
          "Set different quorums for proposal types by risk level",
          "Implement supermajority requirements for critical changes",
          "Add minimum voting participation checks",
          "Configure quorum adjustment mechanisms",
          "Test quorum calculations under various scenarios",
        ],
        tips: [
          "Higher quorums increase security but may cause governance gridlock",
          "Consider dynamic quorum based on proposal impact",
        ],
        platformLinks: [
          { name: "DAO Governance", path: "/dao-governance" },
          { name: "Reports", path: "/reports" },
        ],
      },
    ],
  },
  {
    id: "l2-controls-implementation",
    name: "Layer 2 Compliance Controls",
    description: "Guide to implementing compliance controls for Layer 2 rollups including Arbitrum, Optimism, and ZK-rollups",
    category: "control-implementation",
    estimatedTime: "4-6 hours",
    difficulty: "advanced",
    frameworks: ["DeFi Security", "Blockchain Compliance"],
    businessTypes: ["DeFi", "L2 Protocol", "Bridge Operator"],
    icon: Layers,
    steps: [
      {
        id: "step-1",
        title: "Assess L2 Architecture",
        description: "Evaluate your Layer 2 rollup architecture and identify compliance requirements specific to the L2 type.",
        checklistItems: [
          "Identify rollup type (Optimistic vs ZK)",
          "Map data availability layer dependencies",
          "Document sequencer centralization risks",
          "Assess withdrawal delay implications",
          "Review L1 settlement mechanisms",
          "Identify bridge contract security requirements",
        ],
        tips: [
          "Different L2 types have different security assumptions",
          "Consider force inclusion mechanisms for censorship resistance",
        ],
        platformLinks: [
          { name: "L2 Controls", path: "/l2-controls" },
          { name: "Blockchain Analytics", path: "/blockchain-analytics" },
        ],
      },
      {
        id: "step-2",
        title: "Implement Data Availability Checks",
        description: "Set up monitoring and verification for data availability on the L2 network.",
        checklistItems: [
          "Configure data availability sampling",
          "Set up blob data verification",
          "Implement calldata monitoring",
          "Create alerts for data withholding",
          "Document DA layer dependencies",
          "Test data recovery procedures",
        ],
        tips: [
          "EIP-4844 blobs require specific monitoring approaches",
          "Consider multiple DA verification sources",
        ],
        platformLinks: [
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
        ],
      },
      {
        id: "step-3",
        title: "Configure Fraud Proof Monitoring",
        description: "Set up systems to monitor and respond to fraud proof challenges on optimistic rollups.",
        checklistItems: [
          "Deploy fraud proof monitoring infrastructure",
          "Configure challenge period alerts",
          "Set up state root verification",
          "Implement dispute game monitoring",
          "Create escalation procedures for challenges",
          "Document challenge response playbook",
        ],
        tips: [
          "Fraud proof windows are critical security parameters",
          "Consider running your own challenger nodes",
        ],
        platformLinks: [
          { name: "Incident Response", path: "/incident-response" },
        ],
      },
      {
        id: "step-4",
        title: "Deploy Sequencer Controls",
        description: "Implement controls for sequencer operations including uptime monitoring and censorship resistance.",
        checklistItems: [
          "Monitor sequencer uptime and performance",
          "Configure transaction ordering compliance",
          "Implement MEV protection at sequencer level",
          "Set up forced transaction inclusion monitoring",
          "Document sequencer failover procedures",
          "Create sequencer decentralization roadmap",
        ],
        tips: [
          "Sequencer centralization is a key L2 risk factor",
          "Plan for sequencer decentralization timeline",
        ],
        platformLinks: [
          { name: "L2 Bridge Monitoring", path: "/l2-bridge-monitoring" },
          { name: "MEV Protection", path: "/mev-protection" },
        ],
      },
    ],
  },
  {
    id: "zk-attestation-implementation",
    name: "Zero-Knowledge Proof Compliance",
    description: "Implement ZK-proof based compliance attestations for privacy-preserving verification",
    category: "control-implementation",
    estimatedTime: "6-8 hours",
    difficulty: "advanced",
    frameworks: ["Privacy Engineering", "Blockchain Compliance"],
    businessTypes: ["Privacy Protocol", "DeFi", "Compliance Platform"],
    icon: Fingerprint,
    steps: [
      {
        id: "step-1",
        title: "Select ZK Framework",
        description: "Evaluate and select the appropriate zero-knowledge proof framework for your compliance use case.",
        checklistItems: [
          "Evaluate ZK-SNARK vs ZK-STARK tradeoffs",
          "Assess proof generation time requirements",
          "Review verification gas costs",
          "Consider trusted setup requirements",
          "Evaluate circuit complexity limits",
          "Select proving system (Groth16, PLONK, Halo2)",
        ],
        tips: [
          "PLONK offers universal setup advantages",
          "Consider client-side vs server-side proof generation",
        ],
        platformLinks: [
          { name: "ZK Attestation", path: "/zk-attestation" },
        ],
        resources: [
          { name: "ZK Framework Comparison", url: "https://docs.circom.io" },
        ],
      },
      {
        id: "step-2",
        title: "Design Circuit Logic",
        description: "Design the zero-knowledge circuit for your specific compliance attestation requirements.",
        checklistItems: [
          "Define public and private inputs",
          "Design constraint system for compliance rules",
          "Implement range proofs for thresholds",
          "Add set membership proofs for allowlists",
          "Optimize circuit for minimal constraints",
          "Document circuit security assumptions",
        ],
        tips: [
          "Fewer constraints mean faster proving time",
          "Use lookup tables for complex logic",
        ],
      },
      {
        id: "step-3",
        title: "Implement Proof Generation",
        description: "Build the proof generation infrastructure for creating compliance attestations.",
        checklistItems: [
          "Set up proving key generation",
          "Implement witness computation",
          "Build proof generation service",
          "Add proof serialization and storage",
          "Create client-side proving option",
          "Test proof generation performance",
        ],
        tips: [
          "Consider proof aggregation for batching",
          "Cache proving keys for performance",
        ],
        platformLinks: [
          { name: "Privacy Controls", path: "/privacy-controls" },
        ],
      },
      {
        id: "step-4",
        title: "Deploy Verification Contracts",
        description: "Deploy and integrate on-chain verifier contracts for ZK proof verification.",
        checklistItems: [
          "Deploy verifier smart contract",
          "Integrate with existing protocol contracts",
          "Implement proof verification hooks",
          "Add verification result caching",
          "Set up verification event logging",
          "Test end-to-end verification flow",
        ],
        tips: [
          "Verification gas costs are critical for usability",
          "Consider batch verification for multiple proofs",
        ],
        platformLinks: [
          { name: "Smart Contract Audit", path: "/smart-contract-audit" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
    ],
  },
  {
    id: "proof-of-reserves-implementation",
    name: "Proof of Reserves Attestation",
    description: "Implement cryptographic proof of reserves using Merkle trees and third-party attestation",
    category: "audit-prep",
    estimatedTime: "5-7 hours",
    difficulty: "intermediate",
    frameworks: ["SOC 2", "Exchange Compliance"],
    businessTypes: ["Crypto Exchange", "Custodian", "Stablecoin Issuer"],
    icon: Wallet,
    steps: [
      {
        id: "step-1",
        title: "Aggregate Reserve Positions",
        description: "Collect and consolidate all reserve asset positions across wallets and custody solutions.",
        checklistItems: [
          "Inventory all custody wallets and addresses",
          "Document cold storage vs hot wallet allocation",
          "Aggregate positions across multiple chains",
          "Reconcile internal ledger with on-chain balances",
          "Document any off-chain reserves",
          "Create snapshot timing procedures",
        ],
        tips: [
          "Use consistent snapshot timing across all sources",
          "Include all asset types in reserves calculation",
        ],
        platformLinks: [
          { name: "Proof of Reserves", path: "/proof-of-reserves" },
          { name: "Stablecoin Reserves", path: "/stablecoin-reserves" },
        ],
      },
      {
        id: "step-2",
        title: "Build Merkle Tree",
        description: "Construct a Merkle tree of user liabilities for cryptographic verification.",
        checklistItems: [
          "Export user balance snapshots",
          "Hash user account data with unique salt",
          "Construct Merkle tree of liabilities",
          "Generate Merkle root for publication",
          "Create individual inclusion proofs",
          "Document tree construction methodology",
        ],
        tips: [
          "Use unique salts per user for privacy",
          "Consider sum tree for liability totals",
        ],
      },
      {
        id: "step-3",
        title: "Generate Cryptographic Proofs",
        description: "Create verifiable proofs linking reserves to liabilities.",
        checklistItems: [
          "Sign reserve addresses with custody keys",
          "Generate signed attestation messages",
          "Create reserve-to-liability ratio proof",
          "Implement user verification interface",
          "Document proof verification process",
          "Test proof verification independently",
        ],
        tips: [
          "Allow users to verify their own inclusion",
          "Publish verification tools as open source",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
      {
        id: "step-4",
        title: "Schedule Third-Party Audits",
        description: "Engage external auditors to verify reserve attestations.",
        checklistItems: [
          "Select qualified auditor (Big 4 or specialized)",
          "Define audit scope and methodology",
          "Provide auditor access to systems",
          "Coordinate snapshot timing with auditor",
          "Review draft attestation report",
          "Address any auditor findings",
        ],
        tips: [
          "Regular attestations build trust over time",
          "Consider real-time reserve dashboards",
        ],
        platformLinks: [
          { name: "Audit Center", path: "/audit-center" },
          { name: "Audit Preparation", path: "/audit-preparation" },
        ],
      },
      {
        id: "step-5",
        title: "Publish Attestation Reports",
        description: "Publish and communicate proof of reserves to stakeholders.",
        checklistItems: [
          "Publish Merkle root on-chain",
          "Release auditor attestation report",
          "Create user verification portal",
          "Communicate methodology transparently",
          "Establish regular attestation schedule",
          "Archive historical attestations",
        ],
        tips: [
          "Transparency builds customer confidence",
          "Make verification as easy as possible for users",
        ],
        platformLinks: [
          { name: "Trust Center", path: "/trust-center" },
          { name: "Reports", path: "/reports" },
        ],
      },
    ],
  },
  {
    id: "restaking-compliance-implementation",
    name: "EigenLayer/Restaking Controls",
    description: "Compliance controls for liquid restaking protocols and EigenLayer AVS operations",
    category: "control-implementation",
    estimatedTime: "4-5 hours",
    difficulty: "advanced",
    frameworks: ["DeFi Security", "Staking Compliance"],
    businessTypes: ["LRT Protocol", "AVS Operator", "DeFi"],
    icon: Layers,
    steps: [
      {
        id: "step-1",
        title: "Assess Restaking Architecture",
        description: "Evaluate the restaking protocol architecture and identify compliance requirements.",
        checklistItems: [
          "Map restaking flow from LST to AVS",
          "Document operator delegation structure",
          "Identify slashing condition exposure",
          "Assess reward distribution mechanisms",
          "Review withdrawal and unbonding periods",
          "Document smart contract dependencies",
        ],
        tips: [
          "Restaking adds layers of smart contract risk",
          "Understand each AVS's slashing conditions",
        ],
        platformLinks: [
          { name: "Restaking Compliance", path: "/restaking-compliance" },
          { name: "DeFi Compliance", path: "/defi-compliance" },
        ],
      },
      {
        id: "step-2",
        title: "Implement Slashing Protection",
        description: "Deploy controls to minimize and respond to slashing events.",
        checklistItems: [
          "Configure operator slashing insurance",
          "Set up slashing event monitoring",
          "Implement automated operator ejection",
          "Create slashing incident response plan",
          "Document slashing risk to users",
          "Test slashing protection mechanisms",
        ],
        tips: [
          "Slashing insurance is critical for user protection",
          "Consider slashing caps and circuit breakers",
        ],
        platformLinks: [
          { name: "Incident Response", path: "/incident-response" },
        ],
      },
      {
        id: "step-3",
        title: "Configure AVS Security",
        description: "Set up security controls for Actively Validated Services operations.",
        checklistItems: [
          "Evaluate AVS security requirements",
          "Implement AVS registration controls",
          "Configure operator set management",
          "Set up AVS performance monitoring",
          "Document AVS risk assessment process",
          "Create AVS onboarding procedures",
        ],
        tips: [
          "Not all AVS have equal security profiles",
          "Diversify across multiple AVS for risk management",
        ],
        platformLinks: [
          { name: "Third Party Risk", path: "/vendor-management?tab=third-party" },
        ],
      },
      {
        id: "step-4",
        title: "Monitor Delegation Risks",
        description: "Implement ongoing monitoring for delegation concentration and operator risks.",
        checklistItems: [
          "Track operator concentration metrics",
          "Monitor delegation flow patterns",
          "Set up alerts for unusual activity",
          "Review operator performance regularly",
          "Document operator due diligence process",
          "Create operator rotation procedures",
        ],
        tips: [
          "Operator concentration increases systemic risk",
          "Maintain operator diversity requirements",
        ],
        platformLinks: [
          { name: "Blockchain Analytics", path: "/blockchain-analytics" },
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
        ],
      },
    ],
  },
  {
    id: "bridge-risk-implementation",
    name: "Cross-Chain Bridge Security",
    description: "Security controls for cross-chain bridges including validator monitoring and fund protection",
    category: "control-implementation",
    estimatedTime: "5-6 hours",
    difficulty: "advanced",
    frameworks: ["DeFi Security", "Cross-Chain Compliance"],
    businessTypes: ["Bridge Operator", "DeFi", "Multi-chain Protocol"],
    icon: ArrowRightLeft,
    steps: [
      {
        id: "step-1",
        title: "Assess Bridge Architecture",
        description: "Evaluate your bridge architecture and identify security-critical components.",
        checklistItems: [
          "Document bridge type (lock-mint, liquidity, messaging)",
          "Map validator or guardian set composition",
          "Identify key management procedures",
          "Review message verification mechanisms",
          "Document chain-specific adapters",
          "Assess finality requirements per chain",
        ],
        tips: [
          "Different bridge types have different trust assumptions",
          "Consider canonical vs third-party bridge tradeoffs",
        ],
        platformLinks: [
          { name: "Bridge Risk Suite", path: "/bridge-risk-suite" },
          { name: "Multi-Chain Compliance", path: "/multi-chain-compliance" },
        ],
      },
      {
        id: "step-2",
        title: "Implement Validator Controls",
        description: "Deploy security controls for bridge validator operations.",
        checklistItems: [
          "Configure multi-sig threshold requirements",
          "Implement validator key rotation",
          "Set up validator monitoring and alerting",
          "Create validator onboarding procedures",
          "Document validator slashing conditions",
          "Test validator failover scenarios",
        ],
        tips: [
          "Higher thresholds increase security but reduce liveness",
          "Geographic and organizational distribution matters",
        ],
        platformLinks: [
          { name: "L2 Bridge Monitoring", path: "/l2-bridge-monitoring" },
        ],
      },
      {
        id: "step-3",
        title: "Configure Fund Limits",
        description: "Implement rate limits and caps to protect bridge funds from exploitation.",
        checklistItems: [
          "Set per-transaction transfer limits",
          "Configure daily volume caps",
          "Implement time-delayed withdrawals for large amounts",
          "Create circuit breaker mechanisms",
          "Set up liquidity monitoring",
          "Document emergency pause procedures",
        ],
        tips: [
          "Rate limits can prevent total fund loss in exploits",
          "Balance security with user experience",
        ],
        platformLinks: [
          { name: "Flash Loan Risk", path: "/flash-loan-risk" },
        ],
      },
      {
        id: "step-4",
        title: "Deploy Monitoring Alerts",
        description: "Set up comprehensive monitoring and alerting for bridge security.",
        checklistItems: [
          "Monitor bridge TVL and flow anomalies",
          "Track validator consensus and participation",
          "Set up alerts for unusual transaction patterns",
          "Monitor for replay or double-spend attempts",
          "Create incident response runbooks",
          "Test alerting and response procedures",
        ],
        tips: [
          "Fast detection is critical for bridge security",
          "Maintain 24/7 on-call coverage for bridge operations",
        ],
        platformLinks: [
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
          { name: "Incident Response", path: "/incident-response" },
        ],
      },
    ],
  },
  {
    id: "protocol-upgrades-implementation",
    name: "Smart Contract Upgrade Governance",
    description: "Governance framework for managing proxy upgrades, timelock controls, and upgrade authorization",
    category: "control-implementation",
    estimatedTime: "3-4 hours",
    difficulty: "intermediate",
    frameworks: ["Smart Contract Security", "Governance"],
    businessTypes: ["DeFi", "DAO", "Protocol Team"],
    icon: ArrowUpCircle,
    steps: [
      {
        id: "step-1",
        title: "Implement Proxy Patterns",
        description: "Deploy appropriate proxy patterns for upgradeable smart contracts.",
        checklistItems: [
          "Select proxy pattern (UUPS, Transparent, Beacon)",
          "Implement storage layout management",
          "Configure implementation slot correctly",
          "Add upgrade authorization checks",
          "Document proxy architecture decisions",
          "Test upgrade paths thoroughly",
        ],
        tips: [
          "UUPS is more gas efficient for users",
          "Storage collisions are a critical risk",
        ],
        platformLinks: [
          { name: "Protocol Upgrades", path: "/protocol-upgrades" },
          { name: "Smart Contract Audit", path: "/smart-contract-audit" },
        ],
        resources: [
          { name: "OpenZeppelin Upgrades", url: "https://docs.openzeppelin.com/upgrades" },
        ],
      },
      {
        id: "step-2",
        title: "Configure Timelock Delays",
        description: "Set up timelock contracts to enforce upgrade delays and allow community review.",
        checklistItems: [
          "Deploy timelock controller contract",
          "Configure minimum delay periods",
          "Set up proposer and executor roles",
          "Implement cancellation mechanisms",
          "Document timelock parameters publicly",
          "Test timelock operation flows",
        ],
        tips: [
          "Longer delays give more time for review but reduce agility",
          "Consider different delays for different risk levels",
        ],
        platformLinks: [
          { name: "DAO Governance", path: "/dao-governance" },
        ],
      },
      {
        id: "step-3",
        title: "Set Up Multi-Sig Authorization",
        description: "Configure multi-signature requirements for upgrade execution.",
        checklistItems: [
          "Deploy or configure multi-sig wallet",
          "Set appropriate signer threshold",
          "Distribute keys across trusted parties",
          "Document signer responsibilities",
          "Create key rotation procedures",
          "Test multi-sig signing workflows",
        ],
        tips: [
          "Geographic and organizational distribution increases security",
          "Consider social recovery mechanisms",
        ],
        platformLinks: [
          { name: "Access Control", path: "/access-control" },
        ],
      },
      {
        id: "step-4",
        title: "Document Upgrade Procedures",
        description: "Create comprehensive documentation for the upgrade governance process.",
        checklistItems: [
          "Document upgrade proposal process",
          "Create upgrade testing checklist",
          "Define rollback procedures",
          "Establish communication protocols",
          "Create post-upgrade verification steps",
          "Archive upgrade history and rationale",
        ],
        tips: [
          "Transparency builds community trust",
          "Include audit requirements in upgrade process",
        ],
        platformLinks: [
          { name: "Policies", path: "/policies" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
    ],
  },
  {
    id: "liquidity-pool-compliance",
    name: "AMM/DEX Regulatory Compliance",
    description: "Compliance controls for liquidity pools including AML monitoring and transaction reporting",
    category: "control-implementation",
    estimatedTime: "4-5 hours",
    difficulty: "intermediate",
    frameworks: ["DeFi Security", "AML Compliance"],
    businessTypes: ["DEX", "AMM Protocol", "DeFi"],
    icon: Droplet,
    steps: [
      {
        id: "step-1",
        title: "Implement Pool Monitoring",
        description: "Set up monitoring for liquidity pool activity and health metrics.",
        checklistItems: [
          "Track pool TVL and volume metrics",
          "Monitor liquidity provider activity",
          "Set up price deviation alerts",
          "Track impermanent loss metrics",
          "Monitor pool utilization rates",
          "Document monitoring coverage",
        ],
        tips: [
          "Unusual activity patterns may indicate manipulation",
          "Compare metrics across similar pools",
        ],
        platformLinks: [
          { name: "Liquidity Pool Compliance", path: "/liquidity-pool-compliance" },
          { name: "Blockchain Analytics", path: "/blockchain-analytics" },
        ],
      },
      {
        id: "step-2",
        title: "Configure Transaction Limits",
        description: "Implement transaction size limits and rate controls for compliance.",
        checklistItems: [
          "Set maximum single trade limits",
          "Configure slippage-based protections",
          "Implement daily volume caps per address",
          "Add whale transaction monitoring",
          "Create limit bypass approval process",
          "Document limit rationale and thresholds",
        ],
        tips: [
          "Limits should balance compliance with usability",
          "Consider tiered limits based on verification level",
        ],
      },
      {
        id: "step-3",
        title: "Set Up AML Screening",
        description: "Integrate AML screening for addresses interacting with pools.",
        checklistItems: [
          "Integrate blockchain analytics provider",
          "Configure risk scoring thresholds",
          "Implement sanctioned address blocking",
          "Set up alerts for high-risk interactions",
          "Create review process for flagged addresses",
          "Document AML screening procedures",
        ],
        tips: [
          "Balance decentralization with compliance requirements",
          "Consider privacy-preserving screening options",
        ],
        platformLinks: [
          { name: "VASP Consortium", path: "/consortium" },
          { name: "Travel Rule Gateway", path: "/travel-rule" },
        ],
      },
      {
        id: "step-4",
        title: "Deploy Compliance Reporting",
        description: "Set up transaction reporting and compliance documentation.",
        checklistItems: [
          "Create transaction reporting pipelines",
          "Generate regulatory compliance reports",
          "Implement audit trail for all actions",
          "Set up scheduled report generation",
          "Document report formats and recipients",
          "Archive reports according to retention policy",
        ],
        tips: [
          "Automate reporting to reduce operational burden",
          "Keep reports in regulator-friendly formats",
        ],
        platformLinks: [
          { name: "Reports", path: "/reports" },
          { name: "Audit Log", path: "/audit-log" },
        ],
      },
    ],
  },
  {
    id: "runtime-monitoring-implementation",
    name: "Smart Contract Runtime Monitoring",
    description: "Real-time monitoring for smart contracts including anomaly detection and incident alerting",
    category: "control-implementation",
    estimatedTime: "3-4 hours",
    difficulty: "intermediate",
    frameworks: ["Smart Contract Security", "Incident Response"],
    businessTypes: ["DeFi", "Protocol Team", "Security"],
    icon: Activity,
    steps: [
      {
        id: "step-1",
        title: "Select Monitoring Tools",
        description: "Evaluate and select appropriate monitoring tools for your protocol.",
        checklistItems: [
          "Evaluate OpenZeppelin Defender, Tenderly, Forta",
          "Assess coverage for your target chains",
          "Review alert delivery mechanisms",
          "Consider custom monitoring requirements",
          "Evaluate pricing and scalability",
          "Select primary and backup monitoring solutions",
        ],
        tips: [
          "Use multiple monitoring sources for redundancy",
          "Consider self-hosted options for sensitive data",
        ],
        platformLinks: [
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
        ],
        resources: [
          { name: "OpenZeppelin Defender", url: "https://defender.openzeppelin.com" },
        ],
      },
      {
        id: "step-2",
        title: "Configure Event Listeners",
        description: "Set up listeners for critical smart contract events and state changes.",
        checklistItems: [
          "Identify critical events to monitor",
          "Configure event subscription filters",
          "Set up state change monitoring",
          "Implement function call tracking",
          "Add access control change detection",
          "Document monitored events and rationale",
        ],
        tips: [
          "Focus on security-critical events first",
          "Include upgrade and admin events",
        ],
      },
      {
        id: "step-3",
        title: "Set Up Anomaly Detection",
        description: "Implement anomaly detection for unusual transaction patterns and behavior.",
        checklistItems: [
          "Define baseline metrics for normal behavior",
          "Configure deviation thresholds",
          "Implement volume spike detection",
          "Add price manipulation detection",
          "Set up gas usage anomaly alerts",
          "Create machine learning models if applicable",
        ],
        tips: [
          "Start with simple rules before complex ML",
          "Tune thresholds based on false positive rates",
        ],
        platformLinks: [
          { name: "Blockchain Analytics", path: "/blockchain-analytics" },
        ],
      },
      {
        id: "step-4",
        title: "Deploy Alert Workflows",
        description: "Configure alerting workflows and incident response procedures.",
        checklistItems: [
          "Set up PagerDuty or similar alerting",
          "Configure alert severity levels",
          "Create escalation procedures",
          "Implement automated response actions",
          "Document on-call rotation schedule",
          "Test alert delivery and response flow",
        ],
        tips: [
          "Fast response is critical for DeFi incidents",
          "Practice incident response regularly",
        ],
        platformLinks: [
          { name: "Incident Response", path: "/incident-response" },
          { name: "Incident Command", path: "/incident-command" },
        ],
      },
    ],
  },
  {
    id: "soc2-type2-audit-prep",
    name: "SOC 2 Type II Audit Preparation",
    description: "Comprehensive guide to preparing for and successfully passing your SOC 2 Type II audit. Covers all trust service criteria, evidence collection, and auditor engagement.",
    category: "audit-prep",
    estimatedTime: "40-60 hours",
    difficulty: "advanced",
    frameworks: ["SOC 2"],
    businessTypes: ["SaaS", "FinTech", "Enterprise", "Crypto Exchange"],
    icon: ClipboardCheck,
    steps: [
      {
        id: "step-1",
        title: "Define Audit Scope and Criteria",
        description: "Determine which trust service criteria apply to your organization and define the system boundaries.",
        checklistItems: [
          "Identify systems and services in scope",
          "Select applicable trust service criteria (Security is mandatory)",
          "Document system boundaries and interfaces",
          "Define audit period (typically 6-12 months for Type II)",
          "Identify key stakeholders and control owners",
          "Engage with auditor to confirm scope",
        ],
        tips: [
          "Start with Security criterion - it's always required",
          "Add Availability if you have SLAs with customers",
          "Add Confidentiality for sensitive data handling",
        ],
        platformLinks: [
          { name: "Enterprise Controls", path: "/enterprise-controls" },
          { name: "Privacy Controls", path: "/privacy-controls" },
        ],
      },
      {
        id: "step-2",
        title: "Conduct Gap Assessment",
        description: "Evaluate current controls against SOC 2 requirements and identify gaps.",
        checklistItems: [
          "Map existing controls to SOC 2 criteria",
          "Identify missing controls and policies",
          "Document control deficiencies",
          "Prioritize remediation efforts by risk",
          "Estimate remediation timeline and resources",
          "Create remediation project plan",
        ],
        tips: [
          "Use Halogate's control mapping to accelerate assessment",
          "Focus on high-risk gaps first",
        ],
        platformLinks: [
          { name: "Maturity Assessment", path: "/maturity-assessment" },
          { name: "Audit Findings", path: "/audit-findings" },
        ],
      },
      {
        id: "step-3",
        title: "Implement Required Controls",
        description: "Deploy and operationalize controls to address identified gaps.",
        checklistItems: [
          "Implement access control procedures",
          "Deploy change management process",
          "Establish incident response procedures",
          "Configure logging and monitoring",
          "Implement vendor management program",
          "Deploy security awareness training",
          "Establish risk assessment process",
        ],
        tips: [
          "Document everything as you implement",
          "Ensure controls are operating for the full audit period",
        ],
        platformLinks: [
          { name: "Policy Workspace", path: "/policy-workspace" },
          { name: "Training Center", path: "/training" },
        ],
      },
      {
        id: "step-4",
        title: "Collect and Organize Evidence",
        description: "Gather documentation and artifacts demonstrating control effectiveness over the audit period.",
        checklistItems: [
          "Collect access reviews (quarterly minimum)",
          "Document change management approvals",
          "Gather incident tickets and resolutions",
          "Compile security training completion records",
          "Document vendor assessments and reviews",
          "Collect system monitoring logs and alerts",
          "Organize evidence by control objective",
        ],
        tips: [
          "Use consistent naming conventions for evidence",
          "Include date ranges on all evidence",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
          { name: "Audit Readiness", path: "/audit-readiness" },
        ],
      },
      {
        id: "step-5",
        title: "Prepare Control Documentation",
        description: "Finalize policies, procedures, and system descriptions for auditor review.",
        checklistItems: [
          "Complete system description narrative",
          "Finalize all required policies",
          "Document control activities and procedures",
          "Prepare management assertion letter",
          "Create control matrices and mappings",
          "Review documentation for accuracy",
        ],
        tips: [
          "Have control owners review their sections",
          "Use Halogate templates to ensure completeness",
        ],
        platformLinks: [
          { name: "Policies", path: "/policies" },
          { name: "Template Library", path: "/template-landscape" },
        ],
      },
      {
        id: "step-6",
        title: "Conduct Audit and Address Findings",
        description: "Engage with auditors, respond to inquiries, and remediate any findings.",
        checklistItems: [
          "Schedule audit kickoff meeting",
          "Assign point of contact for each control area",
          "Respond to evidence requests promptly",
          "Prepare personnel for walkthroughs and interviews",
          "Track and remediate any audit findings",
          "Review draft report for accuracy",
        ],
        tips: [
          "Keep detailed notes of all auditor interactions",
          "Address findings before report finalization when possible",
        ],
        platformLinks: [
          { name: "Audit Preparation", path: "/audit-preparation" },
          { name: "Remediation Dashboard", path: "/remediation-dashboard" },
        ],
      },
    ],
  },
  {
    id: "iso27001-certification",
    name: "ISO 27001 Certification Readiness",
    description: "Complete guide to implementing an Information Security Management System (ISMS) and achieving ISO 27001 certification.",
    category: "audit-prep",
    estimatedTime: "80-120 hours",
    difficulty: "advanced",
    frameworks: ["ISO 27001", "ISO 27002"],
    businessTypes: ["Enterprise", "SaaS", "FinTech", "Crypto Exchange"],
    icon: Shield,
    steps: [
      {
        id: "step-1",
        title: "Establish ISMS Context and Scope",
        description: "Define the scope of your ISMS and understand organizational context.",
        checklistItems: [
          "Identify internal and external issues (Clause 4.1)",
          "Determine interested parties and requirements (Clause 4.2)",
          "Define ISMS scope boundaries (Clause 4.3)",
          "Document scope statement",
          "Obtain management commitment and resources",
          "Appoint ISMS management representative",
        ],
        tips: [
          "Start with a focused scope and expand later",
          "Include all relevant business processes and assets",
        ],
        platformLinks: [
          { name: "Enterprise Controls", path: "/enterprise-controls" },
          { name: "Settings", path: "/settings" },
        ],
      },
      {
        id: "step-2",
        title: "Conduct Risk Assessment",
        description: "Identify information security risks and determine treatment options.",
        checklistItems: [
          "Define risk assessment methodology",
          "Identify information assets",
          "Identify threats and vulnerabilities",
          "Assess risk likelihood and impact",
          "Determine risk treatment options",
          "Create risk treatment plan",
          "Document Statement of Applicability (SoA)",
        ],
        tips: [
          "Use a consistent risk scoring methodology",
          "Involve asset owners in risk identification",
        ],
        platformLinks: [
          { name: "Privacy Impact", path: "/pia" },
          { name: "DPIA", path: "/dpia" },
        ],
      },
      {
        id: "step-3",
        title: "Implement Annex A Controls",
        description: "Deploy applicable controls from Annex A based on your risk assessment.",
        checklistItems: [
          "Implement organizational controls (A.5)",
          "Deploy people controls (A.6)",
          "Establish physical controls (A.7)",
          "Implement technological controls (A.8)",
          "Document control implementation",
          "Assign control owners",
          "Define control monitoring metrics",
        ],
        tips: [
          "Prioritize controls addressing highest risks",
          "Use Halogate's 93 ISO 27001:2022 control mappings",
        ],
        platformLinks: [
          { name: "Privacy Controls", path: "/privacy-controls" },
          { name: "Policy Workspace", path: "/policy-workspace" },
        ],
      },
      {
        id: "step-4",
        title: "Develop Required Documentation",
        description: "Create mandatory policies and procedures required by the standard.",
        checklistItems: [
          "Information security policy (Clause 5.2)",
          "Risk assessment and treatment procedures",
          "Statement of Applicability",
          "Control objectives and procedures",
          "Competence and awareness records",
          "Operational planning and control documents",
          "Performance evaluation procedures",
        ],
        tips: [
          "Keep documentation proportionate to organization size",
          "Use Halogate policy templates to accelerate",
        ],
        platformLinks: [
          { name: "Policies", path: "/policies" },
          { name: "Template Library", path: "/template-landscape" },
        ],
      },
      {
        id: "step-5",
        title: "Conduct Internal Audit",
        description: "Perform internal audit to verify ISMS conformance before certification.",
        checklistItems: [
          "Develop internal audit program",
          "Train or engage qualified auditors",
          "Conduct clause-by-clause audit",
          "Audit Annex A control implementation",
          "Document nonconformities",
          "Create corrective action plans",
          "Track remediation to closure",
        ],
        tips: [
          "Internal auditors must be independent of areas audited",
          "Plan audit at least 2-3 months before certification",
        ],
        platformLinks: [
          { name: "Audit Readiness", path: "/audit-readiness" },
          { name: "Audit Findings", path: "/audit-findings" },
        ],
      },
      {
        id: "step-6",
        title: "Management Review and Certification",
        description: "Conduct management review and engage certification body.",
        checklistItems: [
          "Prepare management review inputs",
          "Conduct management review meeting",
          "Document decisions and actions",
          "Select accredited certification body",
          "Complete Stage 1 (documentation) audit",
          "Complete Stage 2 (implementation) audit",
          "Address any audit findings",
        ],
        tips: [
          "Management review must cover all required inputs",
          "Certification audits are typically 2-4 days",
        ],
        platformLinks: [
          { name: "Reports", path: "/reports" },
          { name: "Executive Dashboard", path: "/executive-dashboard" },
        ],
      },
    ],
  },
  {
    id: "gdpr-compliance-implementation",
    name: "GDPR Compliance Implementation",
    description: "Step-by-step guide to achieving and maintaining compliance with the EU General Data Protection Regulation.",
    category: "control-implementation",
    estimatedTime: "60-80 hours",
    difficulty: "intermediate",
    frameworks: ["GDPR", "ISO 27701"],
    businessTypes: ["SaaS", "FinTech", "Enterprise", "Crypto Exchange", "DeFi"],
    icon: Scale,
    steps: [
      {
        id: "step-1",
        title: "Data Mapping and Inventory",
        description: "Create comprehensive records of processing activities (Article 30).",
        checklistItems: [
          "Identify all personal data processing activities",
          "Document purposes and legal bases",
          "Map data flows and transfers",
          "Identify data categories and subject types",
          "Document retention periods",
          "Identify third-party processors",
          "Create Records of Processing Activities (ROPA)",
        ],
        tips: [
          "Start with high-risk processing activities",
          "Involve all departments in data mapping",
        ],
        platformLinks: [
          { name: "Data Inventory", path: "/data-inventory" },
          { name: "ROPA Generator", path: "/ropa-generator" },
        ],
      },
      {
        id: "step-2",
        title: "Establish Lawful Bases",
        description: "Determine and document lawful basis for each processing activity.",
        checklistItems: [
          "Assess appropriate lawful basis for each activity",
          "Document consent mechanisms where applicable",
          "Conduct Legitimate Interest Assessments (LIAs)",
          "Implement consent management system",
          "Review and update privacy notices",
          "Document legal basis decisions",
        ],
        tips: [
          "Consent is not always the best option",
          "LIAs must be documented and balanced",
        ],
        platformLinks: [
          { name: "Consent Hub", path: "/consent-hub" },
          { name: "Legitimate Interest Assessment", path: "/legitimate-interest" },
        ],
      },
      {
        id: "step-3",
        title: "Implement Data Subject Rights",
        description: "Deploy processes to handle all GDPR data subject rights.",
        checklistItems: [
          "Implement right of access process",
          "Establish right to erasure (right to be forgotten)",
          "Enable data portability",
          "Deploy rectification procedures",
          "Implement objection handling",
          "Set up DSAR intake and tracking",
          "Train staff on rights handling",
        ],
        tips: [
          "Response deadline is 30 days (extendable to 90)",
          "Verify identity before fulfilling requests",
        ],
        platformLinks: [
          { name: "DSAR Management", path: "/dsar" },
          { name: "Crypto-Shredding", path: "/crypto-shredding" },
        ],
      },
      {
        id: "step-4",
        title: "Conduct DPIAs for High-Risk Processing",
        description: "Perform Data Protection Impact Assessments where required.",
        checklistItems: [
          "Identify processing requiring DPIA",
          "Describe processing operations",
          "Assess necessity and proportionality",
          "Identify and assess risks to data subjects",
          "Define mitigation measures",
          "Document DPIA outcomes",
          "Consult DPO and supervisory authority if needed",
        ],
        tips: [
          "DPIAs required for large-scale processing, profiling, new technologies",
          "Review DPIAs when processing changes",
        ],
        platformLinks: [
          { name: "DPIA", path: "/dpia" },
          { name: "Privacy Impact", path: "/pia" },
        ],
      },
      {
        id: "step-5",
        title: "Establish Breach Notification Procedures",
        description: "Implement processes to detect, investigate, and report data breaches.",
        checklistItems: [
          "Deploy breach detection mechanisms",
          "Create breach response procedures",
          "Establish 72-hour notification process",
          "Define data subject notification criteria",
          "Create breach register",
          "Train incident response team",
          "Test breach response procedures",
        ],
        tips: [
          "Not all breaches require notification",
          "Document even minor incidents",
        ],
        platformLinks: [
          { name: "Breach Management", path: "/breach-management" },
          { name: "Incident Command", path: "/incident-command" },
        ],
      },
      {
        id: "step-6",
        title: "Manage International Transfers",
        description: "Implement appropriate safeguards for cross-border data transfers.",
        checklistItems: [
          "Map all international data transfers",
          "Identify transfer mechanism for each flow",
          "Implement Standard Contractual Clauses",
          "Conduct Transfer Impact Assessments (TIAs)",
          "Document supplementary measures if needed",
          "Monitor adequacy decisions",
          "Update contracts with processors",
        ],
        tips: [
          "Post-Schrems II, TIAs are essential",
          "Consider data localization where practical",
        ],
        platformLinks: [
          { name: "Transfer Impact Assessment", path: "/transfer-impact-assessment" },
          { name: "Cross-Border Transfers", path: "/cross-border-transfers" },
        ],
      },
    ],
  },
  {
    id: "hipaa-security-rule",
    name: "HIPAA Security Rule Compliance",
    description: "Comprehensive guide to implementing HIPAA Security Rule safeguards for protecting electronic Protected Health Information (ePHI).",
    category: "control-implementation",
    estimatedTime: "50-70 hours",
    difficulty: "advanced",
    frameworks: ["HIPAA"],
    businessTypes: ["Healthcare", "HealthTech", "Enterprise"],
    icon: Shield,
    steps: [
      {
        id: "step-1",
        title: "Conduct Security Risk Assessment",
        description: "Perform comprehensive risk analysis as required by HIPAA Security Rule.",
        checklistItems: [
          "Inventory all ePHI locations and systems",
          "Identify threats and vulnerabilities",
          "Assess likelihood and impact of threats",
          "Document current security measures",
          "Evaluate risk levels",
          "Create risk management plan",
          "Document risk assessment findings",
        ],
        tips: [
          "Risk assessment is required annually minimum",
          "Document methodology and scope",
        ],
        platformLinks: [
          { name: "Privacy Impact", path: "/pia" },
          { name: "Data Discovery", path: "/data-discovery" },
        ],
      },
      {
        id: "step-2",
        title: "Implement Administrative Safeguards",
        description: "Deploy administrative policies and procedures for ePHI protection.",
        checklistItems: [
          "Designate Security Officer",
          "Implement workforce security procedures",
          "Deploy access management policies",
          "Establish security awareness training",
          "Create incident response procedures",
          "Implement contingency plan",
          "Establish evaluation procedures",
          "Document Business Associate agreements",
        ],
        tips: [
          "Security Officer can have other duties",
          "Training must be role-appropriate",
        ],
        platformLinks: [
          { name: "Training Center", path: "/training" },
          { name: "Policy Workspace", path: "/policy-workspace" },
        ],
      },
      {
        id: "step-3",
        title: "Implement Physical Safeguards",
        description: "Deploy physical security measures for facilities and workstations.",
        checklistItems: [
          "Implement facility access controls",
          "Deploy workstation use policies",
          "Establish workstation security measures",
          "Create device and media controls",
          "Implement disposal procedures",
          "Document media re-use procedures",
          "Track hardware and electronic media",
        ],
        tips: [
          "Include remote work scenarios",
          "Track all portable devices with ePHI",
        ],
        platformLinks: [
          { name: "Privacy Controls", path: "/privacy-controls" },
          { name: "Enterprise Controls", path: "/enterprise-controls" },
        ],
      },
      {
        id: "step-4",
        title: "Implement Technical Safeguards",
        description: "Deploy technical security measures for ePHI protection.",
        checklistItems: [
          "Implement unique user identification",
          "Deploy emergency access procedures",
          "Implement automatic logoff",
          "Deploy encryption and decryption",
          "Implement audit controls",
          "Deploy integrity controls",
          "Implement transmission security",
          "Configure access controls",
        ],
        tips: [
          "Encryption is addressable but highly recommended",
          "Audit logs must be reviewed regularly",
        ],
        platformLinks: [
          { name: "KMS Management", path: "/settings" },
          { name: "Audit Log", path: "/audit-log" },
        ],
      },
      {
        id: "step-5",
        title: "Establish Business Associate Compliance",
        description: "Ensure all business associates meet HIPAA requirements.",
        checklistItems: [
          "Inventory all business associates",
          "Execute Business Associate Agreements (BAAs)",
          "Verify BA security practices",
          "Monitor BA compliance",
          "Establish BA incident reporting",
          "Review BAAs annually",
          "Document BA due diligence",
        ],
        tips: [
          "Subcontractors also need BAAs",
          "Retain copies of all agreements",
        ],
        platformLinks: [
          { name: "Vendor Management", path: "/vendor-management" },
          { name: "Third-Party Risk", path: "/vendor-management?tab=third-party" },
        ],
      },
      {
        id: "step-6",
        title: "Test and Validate Controls",
        description: "Verify effectiveness of implemented safeguards.",
        checklistItems: [
          "Conduct penetration testing",
          "Test contingency procedures",
          "Validate backup and recovery",
          "Review audit logs",
          "Test incident response",
          "Conduct workforce training assessments",
          "Document testing results",
        ],
        tips: [
          "Testing should be at least annual",
          "Document remediation of findings",
        ],
        platformLinks: [
          { name: "Audit Readiness", path: "/audit-readiness" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
    ],
  },
  {
    id: "ccpa-consumer-rights",
    name: "CCPA/CPRA Consumer Rights Implementation",
    description: "Complete guide to implementing California consumer privacy rights and business obligations under CCPA and CPRA.",
    category: "control-implementation",
    estimatedTime: "30-50 hours",
    difficulty: "intermediate",
    frameworks: ["CCPA"],
    businessTypes: ["SaaS", "Enterprise", "Retail", "FinTech"],
    icon: Users,
    steps: [
      {
        id: "step-1",
        title: "Determine CCPA Applicability",
        description: "Assess whether your business is subject to CCPA requirements.",
        checklistItems: [
          "Evaluate annual revenue thresholds ($25M+)",
          "Assess data volume thresholds (100K+ consumers)",
          "Evaluate revenue from selling/sharing data (50%+)",
          "Identify if you are a service provider",
          "Document applicability determination",
          "Monitor for threshold changes",
        ],
        tips: [
          "CPRA lowered thresholds for some requirements",
          "Service providers have different obligations",
        ],
        platformLinks: [
          { name: "Data Inventory", path: "/data-inventory" },
          { name: "Settings", path: "/settings" },
        ],
      },
      {
        id: "step-2",
        title: "Implement Privacy Notice Requirements",
        description: "Create and deploy required privacy disclosures.",
        checklistItems: [
          "Create comprehensive privacy policy",
          "Disclose categories of personal information collected",
          "Disclose purposes of collection",
          "Disclose sale/sharing practices",
          "Disclose retention periods",
          "Provide notice at collection",
          "Create financial incentive notices if applicable",
        ],
        tips: [
          "Update notices when practices change",
          "Use plain language consumers can understand",
        ],
        platformLinks: [
          { name: "Privacy Notice Management", path: "/privacy-notice-management" },
          { name: "Privacy Policy Generator", path: "/privacy-policy" },
        ],
      },
      {
        id: "step-3",
        title: "Deploy Consumer Rights Handling",
        description: "Implement processes to handle all CCPA consumer rights requests.",
        checklistItems: [
          "Implement right to know (access) request process",
          "Deploy right to delete procedures",
          "Implement right to correct",
          "Create opt-out of sale/sharing mechanism",
          "Implement limit sensitive PI processing",
          "Deploy verification procedures",
          "Train staff on request handling",
        ],
        tips: [
          "Must provide two methods to submit requests",
          "45-day response deadline (extendable to 90)",
        ],
        platformLinks: [
          { name: "DSAR Management", path: "/dsar" },
          { name: "Consent Hub", path: "/consent-hub" },
        ],
      },
      {
        id: "step-4",
        title: "Implement Do Not Sell/Share",
        description: "Deploy opt-out mechanisms for sale and sharing of personal information.",
        checklistItems: [
          "Add \"Do Not Sell or Share\" link to website",
          "Implement opt-out preference signals (GPC)",
          "Deploy cookie consent for cross-context advertising",
          "Update advertising and analytics configurations",
          "Notify third parties of opt-outs",
          "Document opt-out processing",
          "Respect opt-outs for 12 months minimum",
        ],
        tips: [
          "Must honor Global Privacy Control signals",
          "Track opt-out preferences across touchpoints",
        ],
        platformLinks: [
          { name: "Consent Management", path: "/consent-hub?tab=records" },
          { name: "Cookie Profiling", path: "/consent-hub?tab=platform" },
        ],
      },
      {
        id: "step-5",
        title: "Manage Service Provider Contracts",
        description: "Ensure contracts with service providers meet CCPA requirements.",
        checklistItems: [
          "Identify all service providers and contractors",
          "Execute CCPA-compliant contracts",
          "Include required contract provisions",
          "Document processing limitations",
          "Establish notification requirements",
          "Verify service provider compliance",
          "Review contracts annually",
        ],
        tips: [
          "CPRA has specific contract requirements",
          "Contractors have different requirements than SPs",
        ],
        platformLinks: [
          { name: "Vendor Management", path: "/vendor-management" },
          { name: "Third-Party Risk", path: "/vendor-management?tab=third-party" },
        ],
      },
    ],
  },
  {
    id: "evidence-collection-automation",
    name: "Automated Evidence Collection Setup",
    description: "Guide to automating continuous evidence collection for audit readiness across all compliance frameworks.",
    category: "evidence-collection",
    estimatedTime: "15-25 hours",
    difficulty: "intermediate",
    frameworks: ["SOC 2", "ISO 27001", "GDPR", "HIPAA"],
    businessTypes: ["SaaS", "Enterprise", "FinTech", "Crypto Exchange"],
    icon: Zap,
    steps: [
      {
        id: "step-1",
        title: "Map Evidence Requirements",
        description: "Identify evidence requirements for each control across frameworks.",
        checklistItems: [
          "List all controls requiring evidence",
          "Identify evidence types for each control",
          "Map evidence to source systems",
          "Determine collection frequency",
          "Identify manual vs. automated evidence",
          "Create evidence collection matrix",
        ],
        tips: [
          "Start with highest-risk controls",
          "Focus on evidence that supports multiple frameworks",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
          { name: "Enterprise Controls", path: "/enterprise-controls" },
        ],
      },
      {
        id: "step-2",
        title: "Configure Automation Connectors",
        description: "Set up integrations with source systems for automated evidence collection.",
        checklistItems: [
          "Connect identity provider (Okta, Azure AD, etc.)",
          "Integrate cloud infrastructure (AWS, GCP, Azure)",
          "Connect version control systems",
          "Integrate ticketing systems (Jira, etc.)",
          "Connect endpoint management",
          "Integrate HR systems for training records",
          "Test all integrations",
        ],
        tips: [
          "Use read-only API access where possible",
          "Document integration credentials securely",
        ],
        platformLinks: [
          { name: "Automation Hub", path: "/automation-hub" },
          { name: "Integration Directory", path: "/integration-directory" },
        ],
      },
      {
        id: "step-3",
        title: "Configure Collection Schedules",
        description: "Set up automated collection schedules and retention policies.",
        checklistItems: [
          "Configure daily/weekly/monthly collection jobs",
          "Set up real-time collection for critical evidence",
          "Define retention periods per evidence type",
          "Configure alert thresholds for failures",
          "Set up backup collection methods",
          "Document collection schedules",
        ],
        tips: [
          "Align schedules with audit periods",
          "More frequent collection for high-risk areas",
        ],
        platformLinks: [
          { name: "Workflow Builder", path: "/automation-hub?tab=workflows" },
          { name: "Automation Studio", path: "/automation-hub?tab=studio" },
        ],
      },
      {
        id: "step-4",
        title: "Validate and Monitor Collection",
        description: "Verify evidence collection is working and maintain ongoing monitoring.",
        checklistItems: [
          "Verify evidence completeness",
          "Validate evidence format and quality",
          "Test evidence retrieval",
          "Configure collection failure alerts",
          "Set up weekly collection reports",
          "Document validation procedures",
        ],
        tips: [
          "Review collection status before audits",
          "Address failures within 24 hours",
        ],
        platformLinks: [
          { name: "Evidence Automation", path: "/evidence-automation" },
          { name: "Audit Readiness", path: "/audit-readiness" },
        ],
      },
    ],
  },
  {
    id: "policy-documentation-framework",
    name: "Policy Documentation Framework",
    description: "Establish a comprehensive policy documentation program covering all major compliance frameworks.",
    category: "documentation",
    estimatedTime: "40-60 hours",
    difficulty: "intermediate",
    frameworks: ["SOC 2", "ISO 27001", "GDPR", "HIPAA", "CCPA"],
    businessTypes: ["SaaS", "Enterprise", "FinTech", "Healthcare", "Crypto Exchange"],
    icon: FileText,
    steps: [
      {
        id: "step-1",
        title: "Establish Policy Governance",
        description: "Create policy management framework and governance structure.",
        checklistItems: [
          "Define policy hierarchy (policies, standards, procedures)",
          "Assign policy ownership",
          "Establish review and approval workflow",
          "Define review frequency (annual minimum)",
          "Create version control procedures",
          "Establish exception handling process",
        ],
        tips: [
          "Executive sign-off adds credibility",
          "Clear ownership ensures maintenance",
        ],
        platformLinks: [
          { name: "Policy Workspace", path: "/policy-workspace" },
          { name: "Settings", path: "/settings" },
        ],
      },
      {
        id: "step-2",
        title: "Create Core Security Policies",
        description: "Develop foundational security policies required by most frameworks.",
        checklistItems: [
          "Information Security Policy",
          "Access Control Policy",
          "Data Classification Policy",
          "Acceptable Use Policy",
          "Incident Response Policy",
          "Change Management Policy",
          "Business Continuity Policy",
          "Vendor Management Policy",
        ],
        tips: [
          "Use Halogate templates as starting point",
          "Customize for your environment",
        ],
        platformLinks: [
          { name: "Template Library", path: "/template-landscape" },
          { name: "Policies", path: "/policies" },
        ],
      },
      {
        id: "step-3",
        title: "Create Privacy-Specific Policies",
        description: "Develop policies addressing privacy requirements (GDPR, CCPA, HIPAA).",
        checklistItems: [
          "Privacy Policy (external)",
          "Data Protection Policy (internal)",
          "Data Retention Policy",
          "Data Subject Rights Policy",
          "Consent Management Policy",
          "International Data Transfer Policy",
          "Breach Notification Policy",
        ],
        tips: [
          "Align internal and external policies",
          "Include specific regulatory references",
        ],
        platformLinks: [
          { name: "Privacy Policy Generator", path: "/privacy-policy" },
          { name: "Privacy Notice Management", path: "/privacy-notice-management" },
        ],
      },
      {
        id: "step-4",
        title: "Develop Operational Procedures",
        description: "Create detailed procedures supporting policy implementation.",
        checklistItems: [
          "Access provisioning/deprovisioning procedure",
          "Password management procedure",
          "Incident handling procedure",
          "Change request procedure",
          "Backup and recovery procedure",
          "Vulnerability management procedure",
          "Security awareness training procedure",
        ],
        tips: [
          "Procedures should be step-by-step actionable",
          "Include responsible parties and timelines",
        ],
        platformLinks: [
          { name: "Implementation Playbook", path: "/implementation-playbook" },
          { name: "Compliance Processes", path: "/compliance-processes" },
        ],
      },
      {
        id: "step-5",
        title: "Deploy and Communicate Policies",
        description: "Roll out policies to workforce and ensure acknowledgment.",
        checklistItems: [
          "Publish policies to accessible location",
          "Communicate new/updated policies",
          "Obtain acknowledgments from workforce",
          "Track acknowledgment completion",
          "Conduct policy training where needed",
          "Maintain acknowledgment records",
        ],
        tips: [
          "Annual re-acknowledgment is best practice",
          "Use automated reminders for compliance",
        ],
        platformLinks: [
          { name: "Training Center", path: "/training" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
    ],
  },
  {
    id: "vendor-risk-assessment",
    name: "Third-Party Vendor Risk Assessment",
    description: "Comprehensive guide to assessing and managing third-party vendor security and privacy risks.",
    category: "remediation",
    estimatedTime: "20-30 hours",
    difficulty: "intermediate",
    frameworks: ["SOC 2", "ISO 27001", "GDPR", "HIPAA"],
    businessTypes: ["SaaS", "Enterprise", "FinTech", "Healthcare", "Crypto Exchange"],
    icon: Building2,
    steps: [
      {
        id: "step-1",
        title: "Inventory and Classify Vendors",
        description: "Create comprehensive vendor inventory with risk classifications.",
        checklistItems: [
          "Identify all third-party vendors",
          "Document services provided by each vendor",
          "Identify data shared with each vendor",
          "Classify vendors by risk tier (critical, high, medium, low)",
          "Document access levels granted",
          "Track contract terms and renewal dates",
        ],
        tips: [
          "Focus assessment efforts on critical vendors",
          "Include shadow IT discovery",
        ],
        platformLinks: [
          { name: "Vendor Management", path: "/vendor-management" },
          { name: "Third-Party Risk", path: "/vendor-management?tab=third-party" },
        ],
      },
      {
        id: "step-2",
        title: "Conduct Due Diligence Assessments",
        description: "Perform security and privacy assessments for each vendor.",
        checklistItems: [
          "Send security questionnaires",
          "Review SOC 2 reports or ISO certifications",
          "Evaluate privacy practices and DPAs",
          "Assess technical security controls",
          "Review incident history",
          "Evaluate financial stability",
          "Document assessment findings",
        ],
        tips: [
          "Request SOC 2 Type II if available",
          "Use standardized questionnaires (SIG, CAIQ)",
        ],
        platformLinks: [
          { name: "Security Questionnaire", path: "/security-questionnaire" },
          { name: "Vendor Risk", path: "/vendor-management?tab=risk" },
        ],
      },
      {
        id: "step-3",
        title: "Execute Contractual Safeguards",
        description: "Ensure appropriate contractual protections are in place.",
        checklistItems: [
          "Execute Data Processing Agreements (DPAs)",
          "Include security requirements in contracts",
          "Define incident notification requirements",
          "Include audit rights",
          "Define data handling and return/deletion",
          "Include termination provisions",
          "Document all agreements",
        ],
        tips: [
          "Legal review is essential for critical vendors",
          "Negotiate audit rights proactively",
        ],
        platformLinks: [
          { name: "Legal Documents", path: "/legal-documents" },
          { name: "Template Library", path: "/template-landscape" },
        ],
      },
      {
        id: "step-4",
        title: "Implement Ongoing Monitoring",
        description: "Establish continuous vendor risk monitoring program.",
        checklistItems: [
          "Schedule annual reassessments for critical vendors",
          "Monitor vendor security posture changes",
          "Track compliance with SLAs",
          "Monitor for vendor security incidents",
          "Review vendor SOC reports annually",
          "Track contract renewals and reviews",
          "Document monitoring activities",
        ],
        tips: [
          "Critical vendors need more frequent review",
          "Automate monitoring where possible",
        ],
        platformLinks: [
          { name: "Vendor Management", path: "/vendor-management" },
          { name: "Reports", path: "/reports" },
        ],
      },
    ],
  },
  {
    id: "sox404-icfr-implementation",
    name: "SOX 404 ICFR Implementation",
    description: "Complete implementation guide for Sarbanes-Oxley Section 404 internal controls over financial reporting (ICFR) compliance.",
    category: "control-implementation",
    estimatedTime: "15-20 hours",
    difficulty: "advanced",
    frameworks: ["SOX 404", "SEC"],
    businessTypes: ["Exchange", "Custodian", "Public Company"],
    icon: Building2,
    steps: [
      {
        id: "step-1",
        title: "Scope Material Accounts",
        description: "Identify material accounts and significant processes affecting financial statements.",
        checklistItems: [
          "Define materiality thresholds with finance team",
          "Identify material account balances and disclosures",
          "Map significant processes to material accounts",
          "Determine locations in scope",
          "Identify IT systems supporting financial reporting",
        ],
        tips: [
          "Start with quantitative materiality then consider qualitative factors",
          "Focus on accounts with high transaction volume or estimation complexity",
        ],
        platformLinks: [
          { name: "RCSA Dashboard", path: "/rcsa" },
          { name: "Data Inventory", path: "/data-inventory" },
        ],
      },
      {
        id: "step-2",
        title: "Document Control Activities",
        description: "Create comprehensive documentation of all control activities.",
        checklistItems: [
          "Develop control matrices for each significant process",
          "Document control objectives and assertions addressed",
          "Identify control frequency and responsible parties",
          "Document key controls vs. complementary controls",
          "Create process narratives and flowcharts",
          "Document IT general controls (ITGCs)",
        ],
        platformLinks: [
          { name: "Policy Management", path: "/policies" },
        ],
      },
      {
        id: "step-3",
        title: "Evaluate Control Design",
        description: "Assess whether controls are designed effectively to address identified risks.",
        checklistItems: [
          "Perform walkthroughs for each significant process",
          "Verify controls address relevant financial statement assertions",
          "Assess precision of management review controls",
          "Evaluate segregation of duties",
          "Identify compensating controls for design gaps",
        ],
        tips: [
          "Document walkthrough procedures and participants",
          "Use inquiry, observation, and inspection in walkthroughs",
        ],
      },
      {
        id: "step-4",
        title: "Test Operating Effectiveness",
        description: "Execute control testing to validate controls operate as designed.",
        checklistItems: [
          "Develop testing strategy and sample sizes",
          "Execute control testing procedures",
          "Document testing results and exceptions",
          "Evaluate severity of identified exceptions",
          "Prepare remediation plans for deficiencies",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
          { name: "Audit Findings", path: "/audit-findings" },
        ],
      },
      {
        id: "step-5",
        title: "Prepare Management Assessment",
        description: "Document management's assessment of ICFR effectiveness.",
        checklistItems: [
          "Aggregate and evaluate control deficiencies",
          "Classify deficiencies (deficiency, significant deficiency, material weakness)",
          "Document remediation status",
          "Prepare management report on ICFR",
          "Coordinate with external auditors",
        ],
        platformLinks: [
          { name: "Auditor Workspace", path: "/auditor-workspace" },
        ],
      },
    ],
  },
  {
    id: "fedramp-authorization-prep",
    name: "FedRAMP Authorization Preparation",
    description: "Step-by-step guide to prepare for FedRAMP authorization, including documentation development and 3PAO engagement.",
    category: "audit-prep",
    estimatedTime: "40-60 hours",
    difficulty: "advanced",
    frameworks: ["FedRAMP", "NIST 800-53"],
    businessTypes: ["Cloud Provider", "SaaS", "Government Contractor"],
    icon: ShieldAlert,
    steps: [
      {
        id: "step-1",
        title: "Determine Impact Level",
        description: "Assess your system's impact level and select authorization path.",
        checklistItems: [
          "Review FIPS 199 categorization guidance",
          "Analyze data types processed, stored, transmitted",
          "Determine Low, Moderate, or High impact level",
          "Choose JAB vs Agency authorization path",
          "Understand FedRAMP Marketplace requirements",
        ],
        tips: [
          "Most commercial cloud systems qualify for Moderate impact",
          "Agency path is typically faster but requires an agency sponsor",
        ],
        platformLinks: [
          { name: "RCSA Dashboard", path: "/rcsa" },
        ],
      },
      {
        id: "step-2",
        title: "Develop System Security Plan",
        description: "Create comprehensive SSP documenting all security controls.",
        checklistItems: [
          "Use FedRAMP SSP template",
          "Document system architecture and boundary",
          "Complete control implementation details",
          "Document inherited controls from underlying CSPs",
          "Include customer responsibility matrix",
          "Complete all required attachments",
        ],
        tips: [
          "SSP typically runs 500+ pages for Moderate systems",
          "Use FedRAMP's control-by-control guidance",
        ],
        platformLinks: [
          { name: "Policy Management", path: "/policies" },
        ],
      },
      {
        id: "step-3",
        title: "Implement Required Controls",
        description: "Implement FedRAMP baseline controls for your impact level.",
        checklistItems: [
          "Implement access control (AC) family controls",
          "Deploy audit and accountability (AU) controls",
          "Establish incident response (IR) procedures",
          "Implement configuration management (CM) controls",
          "Deploy continuous monitoring capabilities",
          "Establish vulnerability management program",
        ],
        platformLinks: [
          { name: "Access Control", path: "/access-control" },
          { name: "Audit Log", path: "/audit-log" },
          { name: "Incident Response", path: "/incident-response" },
        ],
      },
      {
        id: "step-4",
        title: "Engage 3PAO",
        description: "Select and work with Third-Party Assessment Organization.",
        checklistItems: [
          "Review FedRAMP-recognized 3PAOs",
          "Obtain quotes and compare capabilities",
          "Execute 3PAO engagement agreement",
          "Participate in kickoff meeting",
          "Coordinate readiness assessment (optional)",
        ],
        tips: [
          "3PAO costs vary significantly - get multiple quotes",
          "Readiness assessment helps identify gaps early",
        ],
      },
      {
        id: "step-5",
        title: "Complete Security Assessment",
        description: "Support 3PAO during security assessment activities.",
        checklistItems: [
          "Provide access to systems and documentation",
          "Support penetration testing activities",
          "Respond to 3PAO questions promptly",
          "Review Security Assessment Report (SAR)",
          "Develop Plan of Action and Milestones (POA&M)",
        ],
        platformLinks: [
          { name: "Audit Findings", path: "/audit-findings" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
    ],
  },
  {
    id: "cmmc-level2-implementation",
    name: "CMMC Level 2 Implementation",
    description: "Implementation guide for Cybersecurity Maturity Model Certification Level 2 requirements protecting CUI.",
    category: "control-implementation",
    estimatedTime: "20-30 hours",
    difficulty: "advanced",
    frameworks: ["CMMC", "NIST 800-171"],
    businessTypes: ["Defense Contractor", "Government Supplier"],
    icon: Shield,
    steps: [
      {
        id: "step-1",
        title: "Scope CUI Environment",
        description: "Identify all systems and data subject to CMMC requirements.",
        checklistItems: [
          "Identify all CUI in your environment",
          "Map CUI data flows throughout organization",
          "Identify all systems processing, storing, or transmitting CUI",
          "Define assessment boundary",
          "Consider CUI enclave approach to minimize scope",
        ],
        tips: [
          "Smaller scope = faster certification",
          "Work with legal to confirm CUI marking requirements",
        ],
        platformLinks: [
          { name: "Data Inventory", path: "/data-inventory" },
        ],
      },
      {
        id: "step-2",
        title: "Conduct Gap Assessment",
        description: "Assess current state against all 110 NIST 800-171 practices.",
        checklistItems: [
          "Review all 110 practices in 14 control families",
          "Document current implementation status for each",
          "Identify gaps requiring remediation",
          "Prioritize gaps by risk and complexity",
          "Estimate remediation timeline and resources",
        ],
        platformLinks: [
          { name: "RCSA Dashboard", path: "/rcsa" },
        ],
      },
      {
        id: "step-3",
        title: "Develop System Security Plan",
        description: "Create comprehensive SSP documenting control implementation.",
        checklistItems: [
          "Use NIST SP 800-171A as guide",
          "Document organization system description",
          "Complete control implementation for all 110 practices",
          "Identify POA&M items for gaps",
          "Include network diagrams and data flows",
        ],
        platformLinks: [
          { name: "Policy Management", path: "/policies" },
        ],
      },
      {
        id: "step-4",
        title: "Implement Security Controls",
        description: "Close gaps identified in assessment.",
        checklistItems: [
          "Implement multi-factor authentication",
          "Deploy encryption for CUI at rest and in transit",
          "Establish audit logging and review procedures",
          "Implement security awareness training",
          "Deploy endpoint detection and response",
          "Establish incident response procedures",
        ],
        platformLinks: [
          { name: "Access Control", path: "/access-control" },
          { name: "Audit Log", path: "/audit-log" },
          { name: "Incident Response", path: "/incident-response" },
        ],
      },
      {
        id: "step-5",
        title: "Prepare for C3PAO Assessment",
        description: "Get ready for formal certification assessment.",
        checklistItems: [
          "Select C3PAO from CMMC-AB marketplace",
          "Conduct internal mock assessment",
          "Prepare evidence packages for all practices",
          "Brief all personnel on assessment process",
          "Schedule and coordinate assessment logistics",
        ],
        tips: [
          "C3PAOs have varying availability - book early",
          "Personnel interviews are a key part of assessment",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
    ],
  },
  {
    id: "tisax-certification-prep",
    name: "TISAX Certification Preparation",
    description: "Guide to achieving TISAX certification for automotive industry information security requirements.",
    category: "audit-prep",
    estimatedTime: "15-20 hours",
    difficulty: "intermediate",
    frameworks: ["TISAX", "VDA ISA", "ISO 27001"],
    businessTypes: ["Automotive Supplier", "Manufacturing"],
    icon: Car,
    steps: [
      {
        id: "step-1",
        title: "Determine Assessment Level",
        description: "Identify required TISAX assessment level based on data sensitivity.",
        checklistItems: [
          "Review OEM information security requirements",
          "Categorize data by sensitivity level",
          "Determine if prototype protection is needed",
          "Select AL1, AL2, or AL3 assessment level",
          "Register on ENX portal",
        ],
        tips: [
          "Most suppliers need AL2 or AL3",
          "AL3 requires on-site assessment",
        ],
        platformLinks: [
          { name: "Data Inventory", path: "/data-inventory" },
        ],
      },
      {
        id: "step-2",
        title: "Complete VDA ISA Self-Assessment",
        description: "Assess current state against VDA ISA catalog requirements.",
        checklistItems: [
          "Download current VDA ISA catalog",
          "Complete self-assessment for all applicable modules",
          "Include Information Security module (mandatory)",
          "Add Prototype Protection if required",
          "Document maturity level for each control",
        ],
        platformLinks: [
          { name: "RCSA Dashboard", path: "/rcsa" },
        ],
      },
      {
        id: "step-3",
        title: "Implement ISMS Controls",
        description: "Implement required information security management system.",
        checklistItems: [
          "Establish information security policies",
          "Implement access control procedures",
          "Deploy asset management processes",
          "Establish cryptographic controls",
          "Implement physical security measures",
          "Document supplier security requirements",
        ],
        platformLinks: [
          { name: "Policy Management", path: "/policies" },
          { name: "Access Control", path: "/access-control" },
          { name: "Vendor Management", path: "/vendor-management" },
        ],
      },
      {
        id: "step-4",
        title: "Prepare for TISAX Assessment",
        description: "Get ready for the formal TISAX assessment.",
        checklistItems: [
          "Select approved audit provider from ENX",
          "Schedule assessment dates",
          "Prepare evidence for all control areas",
          "Brief relevant personnel on assessment process",
          "Conduct internal audit before assessment",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
      {
        id: "step-5",
        title: "Complete Assessment and Remediation",
        description: "Support assessment and address any findings.",
        checklistItems: [
          "Support audit provider during assessment",
          "Address any non-conformities identified",
          "Provide remediation evidence",
          "Receive TISAX label on ENX portal",
          "Share label with OEM customers",
        ],
        tips: [
          "TISAX labels are valid for 3 years",
          "Plan for recertification in advance",
        ],
        platformLinks: [
          { name: "Audit Findings", path: "/audit-findings" },
        ],
      },
    ],
  },
  {
    id: "hitrust-csf-implementation",
    name: "HITRUST CSF Implementation",
    description: "Complete guide to implementing HITRUST Common Security Framework for healthcare information security.",
    category: "control-implementation",
    estimatedTime: "25-35 hours",
    difficulty: "advanced",
    frameworks: ["HITRUST CSF", "HIPAA", "NIST CSF"],
    businessTypes: ["Healthcare", "Health Tech", "Business Associate"],
    icon: Heart,
    steps: [
      {
        id: "step-1",
        title: "Select Certification Type",
        description: "Choose appropriate HITRUST certification based on risk profile.",
        checklistItems: [
          "Review e1, i1, and r2 certification differences",
          "Assess organizational risk profile",
          "Consider customer requirements",
          "Evaluate timeline and resource constraints",
          "Select appropriate certification path",
        ],
        tips: [
          "e1 is good for smaller organizations",
          "r2 is most comprehensive and recognized",
        ],
        platformLinks: [
          { name: "RCSA Dashboard", path: "/rcsa" },
        ],
      },
      {
        id: "step-2",
        title: "Complete MyCSF Scoping",
        description: "Configure your assessment in HITRUST MyCSF portal.",
        checklistItems: [
          "Access HITRUST MyCSF portal",
          "Complete scoping questionnaire",
          "Identify applicable regulatory factors",
          "Define assessment scope and boundaries",
          "Review generated requirement statements",
        ],
      },
      {
        id: "step-3",
        title: "Implement CSF Controls",
        description: "Implement controls across HITRUST domains.",
        checklistItems: [
          "Implement access control (Domain 01.x)",
          "Deploy human resources security (Domain 02.x)",
          "Establish risk management program (Domain 03.x)",
          "Implement asset management (Domain 07.x)",
          "Deploy audit logging and monitoring (Domain 09.x)",
          "Establish incident management (Domain 11.x)",
        ],
        platformLinks: [
          { name: "Access Control", path: "/access-control" },
          { name: "Audit Log", path: "/audit-log" },
          { name: "Incident Response", path: "/incident-response" },
        ],
      },
      {
        id: "step-4",
        title: "Complete Self-Assessment",
        description: "Complete assessment in MyCSF with supporting evidence.",
        checklistItems: [
          "Score each requirement statement",
          "Upload evidence for each control",
          "Document implementation details",
          "Address any gaps or compensating controls",
          "Review scoring and optimize",
        ],
        tips: [
          "Evidence quality impacts scoring",
          "Focus on policy, procedure, and implementation evidence",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
          { name: "Policy Management", path: "/policies" },
        ],
      },
      {
        id: "step-5",
        title: "External Validation",
        description: "Complete validated assessment with external assessor.",
        checklistItems: [
          "Select HITRUST authorized assessor",
          "Coordinate assessment logistics",
          "Support assessor testing activities",
          "Respond to assessor inquiries",
          "Complete HITRUST QA review process",
          "Receive certification",
        ],
        platformLinks: [
          { name: "Audit Findings", path: "/audit-findings" },
        ],
      },
    ],
  },
  {
    id: "nerc-cip-compliance",
    name: "NERC CIP Compliance Implementation",
    description: "Implementation guide for NERC Critical Infrastructure Protection standards for bulk electric system cyber security.",
    category: "control-implementation",
    estimatedTime: "30-40 hours",
    difficulty: "advanced",
    frameworks: ["NERC CIP", "NIST CSF"],
    businessTypes: ["Energy", "Utilities", "Grid Operator"],
    icon: Zap,
    steps: [
      {
        id: "step-1",
        title: "Identify BES Cyber Systems",
        description: "Categorize all Bulk Electric System Cyber Systems by impact rating.",
        checklistItems: [
          "Identify all BES Cyber Assets",
          "Apply CIP-002 categorization criteria",
          "Assign High, Medium, or Low impact ratings",
          "Document Electronic Security Perimeters",
          "Identify Physical Security Perimeters",
        ],
        tips: [
          "Higher impact ratings mean more stringent requirements",
          "Virtual environments require special consideration",
        ],
        platformLinks: [
          { name: "Data Inventory", path: "/data-inventory" },
        ],
      },
      {
        id: "step-2",
        title: "Develop Security Management Controls",
        description: "Establish CIP-003 security management policies and procedures.",
        checklistItems: [
          "Develop cyber security policy",
          "Assign senior manager responsibility",
          "Create CIP-specific policies and procedures",
          "Establish exception process",
          "Document change control procedures",
        ],
        platformLinks: [
          { name: "Policy Management", path: "/policies" },
        ],
      },
      {
        id: "step-3",
        title: "Implement Personnel and Training",
        description: "Implement CIP-004 personnel risk assessment and training.",
        checklistItems: [
          "Develop CIP-specific training program",
          "Implement personnel risk assessment process",
          "Establish access authorization procedures",
          "Create access revocation process",
          "Document training completion records",
        ],
        platformLinks: [
          { name: "Training", path: "/training" },
          { name: "Access Control", path: "/access-control" },
        ],
      },
      {
        id: "step-4",
        title: "Deploy Electronic Access Controls",
        description: "Implement CIP-005 electronic access perimeter protections.",
        checklistItems: [
          "Define Electronic Security Perimeter boundaries",
          "Implement perimeter access controls",
          "Deploy interactive remote access controls",
          "Establish authentication mechanisms",
          "Document all Electronic Access Points",
        ],
        platformLinks: [
          { name: "Access Control", path: "/access-control" },
        ],
      },
      {
        id: "step-5",
        title: "Establish Incident Response",
        description: "Implement CIP-008 incident reporting and response.",
        checklistItems: [
          "Develop Cyber Security Incident Response Plan",
          "Define incident classification criteria",
          "Establish E-ISAC reporting procedures",
          "Document evidence retention requirements",
          "Test response plan annually",
        ],
        platformLinks: [
          { name: "Incident Response", path: "/incident-response" },
        ],
      },
      {
        id: "step-6",
        title: "Prepare for Compliance Audit",
        description: "Prepare evidence and documentation for Regional Entity audit.",
        checklistItems: [
          "Compile evidence for all CIP standards",
          "Organize evidence by standard and requirement",
          "Conduct internal compliance audit",
          "Address any gaps identified",
          "Brief personnel on audit process",
        ],
        tips: [
          "Evidence retention is critical - maintain 3 years minimum",
          "Self-reports and exceptions must be properly documented",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
          { name: "Audit Findings", path: "/audit-findings" },
        ],
      },
    ],
  },
  {
    id: "eu-ai-act-compliance",
    name: "EU AI Act Compliance",
    description: "Step-by-step guidance for achieving compliance with the European Union AI Act, including risk classification and conformity assessment.",
    category: "ai-governance",
    estimatedTime: "3-4 weeks",
    difficulty: "advanced",
    icon: Bot,
    frameworks: ["EU AI Act", "GDPR", "ISO 27001"],
    businessTypes: ["FinTech", "AI/ML Provider", "SaaS", "Enterprise"],
    steps: [
      {
        id: "step-1",
        title: "AI System Inventory",
        description: "Create a comprehensive inventory of all AI systems used in your organization.",
        checklistItems: [
          "Identify all AI systems in production and development",
          "Document AI system purpose and intended use",
          "Identify deployers and operators of each AI system",
          "Map AI systems to business processes",
          "Document training data sources and origins",
        ],
        tips: [
          "Include AI systems from third-party vendors",
          "Consider machine learning models embedded in existing software",
          "Document algorithmic decision-making systems",
        ],
        platformLinks: [
          { name: "AI Governance Dashboard", path: "/ai-governance" },
          { name: "Data Discovery", path: "/data-discovery" },
        ],
      },
      {
        id: "step-2",
        title: "Risk Classification Assessment",
        description: "Classify each AI system according to EU AI Act risk categories.",
        checklistItems: [
          "Screen for prohibited AI practices per Article 5",
          "Identify Annex III high-risk AI systems",
          "Classify systems as high-risk, limited-risk, or minimal-risk",
          "Document classification rationale for each system",
          "Review embedded AI in critical infrastructure",
        ],
        tips: [
          "Financial services AI often falls under Annex III",
          "Biometric identification systems are typically high-risk",
          "General-purpose AI models require additional assessment",
        ],
        platformLinks: [
          { name: "Controls Library - EU AI Act", path: "/controls-library?framework=EU%20AI%20Act" },
          { name: "RCSA Dashboard", path: "/rcsa" },
        ],
      },
      {
        id: "step-3",
        title: "Risk Management System",
        description: "Establish a risk management system for high-risk AI systems per Article 9.",
        checklistItems: [
          "Design continuous AI risk assessment process",
          "Implement risk identification and analysis procedures",
          "Create risk evaluation and mitigation strategies",
          "Establish residual risk monitoring",
          "Document risk management decisions and rationale",
        ],
        tips: [
          "Risk management must address the entire AI lifecycle",
          "Include foreseeable misuse scenarios in risk analysis",
          "Regular testing is required throughout operational lifetime",
        ],
        platformLinks: [
          { name: "Readiness Paths - EU AI Act", path: "/readiness-paths?framework=eu-ai-act" },
          { name: "Risk Register", path: "/rcsa" },
        ],
      },
      {
        id: "step-4",
        title: "Data Governance Implementation",
        description: "Implement data governance for AI training, validation, and testing data.",
        checklistItems: [
          "Establish data quality criteria and controls",
          "Document training data characteristics and lineage",
          "Implement bias detection and mitigation measures",
          "Create data governance policies for AI",
          "Ensure appropriate data protection measures",
        ],
        tips: [
          "Training data must be relevant, representative, and error-free",
          "Geographic and demographic representation matters",
          "Synthetic data may help address bias issues",
        ],
        platformLinks: [
          { name: "Data Discovery", path: "/data-discovery" },
          { name: "Policy Management", path: "/policies" },
        ],
      },
      {
        id: "step-5",
        title: "Transparency & Human Oversight",
        description: "Implement transparency and human oversight requirements.",
        checklistItems: [
          "Design human oversight mechanisms for high-risk AI",
          "Create user-facing transparency documentation",
          "Implement AI decision logging and audit trails",
          "Establish human intervention capabilities",
          "Document AI limitations and performance boundaries",
        ],
        tips: [
          "Users must understand AI involvement in decisions",
          "Override mechanisms should be accessible",
          "Emotion recognition AI requires specific transparency",
        ],
        platformLinks: [
          { name: "Audit Log", path: "/audit-log" },
          { name: "AI Governance Dashboard", path: "/ai-governance" },
        ],
      },
      {
        id: "step-6",
        title: "Conformity Assessment",
        description: "Complete conformity assessment and prepare for EU database registration.",
        checklistItems: [
          "Conduct internal conformity assessment per Annex VI",
          "Prepare technical documentation per Annex IV",
          "Engage notified body if required for category",
          "Compile conformity declaration",
          "Register in EU AI database before market placement",
        ],
        tips: [
          "Some high-risk systems require third-party conformity assessment",
          "CE marking is required for compliant systems",
          "Maintain documentation for 10 years minimum",
        ],
        platformLinks: [
          { name: "Evidence Library", path: "/evidence-library" },
          { name: "Audit Findings", path: "/audit-findings" },
        ],
      },
    ],
  },
  {
    id: "nist-ai-rmf-implementation",
    name: "NIST AI RMF Implementation",
    description: "Comprehensive guide to implementing the NIST AI Risk Management Framework for trustworthy AI systems.",
    category: "ai-governance",
    estimatedTime: "2-3 weeks",
    difficulty: "intermediate",
    icon: Target,
    frameworks: ["NIST AI RMF", "NIST CSF", "SOC 2"],
    businessTypes: ["AI/ML Provider", "Enterprise", "Government", "FinTech"],
    steps: [
      {
        id: "step-1",
        title: "GOVERN: Establish AI Governance",
        description: "Create the organizational governance foundation for AI risk management.",
        checklistItems: [
          "Establish AI governance roles and responsibilities",
          "Create AI ethics committee or review board",
          "Develop organizational AI policies",
          "Define AI risk tolerance and appetite",
          "Establish AI vendor management procedures",
        ],
        tips: [
          "Executive sponsorship is critical for success",
          "Cross-functional representation improves outcomes",
          "Integrate with existing risk governance structures",
        ],
        platformLinks: [
          { name: "Policy Management", path: "/policies" },
          { name: "AI Governance Dashboard", path: "/ai-governance" },
        ],
      },
      {
        id: "step-2",
        title: "MAP: Context and Impact Assessment",
        description: "Map AI systems, stakeholders, and potential impacts.",
        checklistItems: [
          "Catalog all AI systems with detailed attributes",
          "Identify AI system stakeholders and users",
          "Document intended purposes and contexts of use",
          "Assess potential positive and negative impacts",
          "Map interdependencies between AI systems",
        ],
        tips: [
          "Include indirect stakeholders affected by AI decisions",
          "Consider environmental and societal impacts",
          "Document assumptions about user behavior",
        ],
        platformLinks: [
          { name: "AI Governance Dashboard", path: "/ai-governance" },
          { name: "Controls Library - NIST AI RMF", path: "/controls-library?framework=NIST%20AI%20RMF" },
        ],
      },
      {
        id: "step-3",
        title: "MEASURE: Implement Metrics",
        description: "Develop and implement AI measurement and monitoring capabilities.",
        checklistItems: [
          "Define AI performance metrics and thresholds",
          "Implement bias detection and fairness measurement",
          "Deploy model explainability tools",
          "Create accuracy and reliability benchmarks",
          "Establish continuous monitoring for drift",
        ],
        tips: [
          "Fairness metrics should align with use case context",
          "Multiple bias detection methods improve coverage",
          "Document measurement methodology for reproducibility",
        ],
        platformLinks: [
          { name: "AI Governance Dashboard", path: "/ai-governance" },
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
        ],
      },
      {
        id: "step-4",
        title: "MANAGE: Risk Treatment",
        description: "Implement AI risk treatment and incident response procedures.",
        checklistItems: [
          "Prioritize identified AI risks by severity",
          "Develop risk treatment plans",
          "Implement risk mitigation controls",
          "Create AI incident response procedures",
          "Establish escalation paths for AI issues",
        ],
        tips: [
          "Document residual risk acceptance decisions",
          "Include rollback procedures for AI systems",
          "Practice AI incident response through tabletops",
        ],
        platformLinks: [
          { name: "Readiness Paths - NIST AI RMF", path: "/readiness-paths?framework=nist-ai-rmf" },
          { name: "Incident Response", path: "/incident-response" },
        ],
      },
      {
        id: "step-5",
        title: "Continuous Improvement",
        description: "Establish ongoing AI RMF program improvement processes.",
        checklistItems: [
          "Conduct periodic AI RMF maturity assessments",
          "Review and update AI governance policies",
          "Incorporate lessons learned from incidents",
          "Track regulatory and industry developments",
          "Report AI risk status to leadership",
        ],
        tips: [
          "Benchmark against industry AI practices",
          "Engage with AI standards development",
          "Foster AI risk culture through training",
        ],
        platformLinks: [
          { name: "Maturity Assessment", path: "/maturity-assessment" },
          { name: "Training Center", path: "/training" },
        ],
      },
    ],
  },
  {
    id: "iso-42001-certification",
    name: "ISO/IEC 42001 Certification",
    description: "Guide to achieving ISO/IEC 42001:2023 certification for AI Management Systems (AIMS).",
    category: "ai-governance",
    estimatedTime: "4-5 weeks",
    difficulty: "advanced",
    icon: Brain,
    frameworks: ["ISO/IEC 42001", "ISO 27001", "ISO 27701"],
    businessTypes: ["AI/ML Provider", "Enterprise", "SaaS", "FinTech"],
    steps: [
      {
        id: "step-1",
        title: "Context and Leadership",
        description: "Establish organizational context and leadership commitment for AIMS.",
        checklistItems: [
          "Analyze internal and external context for AI",
          "Identify interested party requirements for AI",
          "Obtain top management commitment for AIMS",
          "Define AIMS scope and boundaries",
          "Establish AI policy with measurable objectives",
        ],
        tips: [
          "Executive sponsorship accelerates certification",
          "Clear scope prevents scope creep during implementation",
          "Integrate AIMS with existing management systems",
        ],
        platformLinks: [
          { name: "AI Governance Dashboard", path: "/ai-governance" },
          { name: "Policy Management", path: "/policies" },
        ],
      },
      {
        id: "step-2",
        title: "Planning and Risk Assessment",
        description: "Plan AIMS implementation and conduct AI-specific risk assessment.",
        checklistItems: [
          "Identify AI risks and opportunities",
          "Conduct AI system impact assessments",
          "Establish AI objectives and plans",
          "Address AI-specific risks per Annex B",
          "Plan resources for AIMS implementation",
        ],
        tips: [
          "Impact assessments should include ethical considerations",
          "Document risk assessment methodology",
          "Consider both individual and societal impacts",
        ],
        platformLinks: [
          { name: "RCSA Dashboard", path: "/rcsa" },
          { name: "Controls Library - ISO 42001", path: "/controls-library?framework=ISO%2FIEC%2042001" },
        ],
      },
      {
        id: "step-3",
        title: "Annex A Control Implementation",
        description: "Implement ISO 42001 Annex A controls for AI management.",
        checklistItems: [
          "Implement AI policy and governance controls (A.2)",
          "Deploy resources for AI controls (A.3)",
          "Establish AI system lifecycle controls (A.4)",
          "Implement data for AI controls (A.5)",
          "Deploy third-party and customer controls (A.6, A.7)",
        ],
        tips: [
          "Annex A controls map to specific ISO 42001 requirements",
          "Statement of Applicability documents control selection",
          "Evidence should demonstrate control effectiveness",
        ],
        platformLinks: [
          { name: "Readiness Paths - ISO 42001", path: "/readiness-paths?framework=iso-42001" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
      {
        id: "step-4",
        title: "Support and Operations",
        description: "Establish AIMS support processes and operational procedures.",
        checklistItems: [
          "Define competence requirements for AI roles",
          "Implement AI awareness and training program",
          "Establish AIMS communication procedures",
          "Create documented information controls",
          "Implement operational planning and control",
        ],
        tips: [
          "Training should cover AI ethics and responsible AI",
          "Document control prevents configuration drift",
          "Communication plan should include external parties",
        ],
        platformLinks: [
          { name: "Training Center", path: "/training" },
          { name: "AI Governance Dashboard", path: "/ai-governance" },
        ],
      },
      {
        id: "step-5",
        title: "Performance Evaluation",
        description: "Implement AIMS performance evaluation and monitoring.",
        checklistItems: [
          "Define AIMS performance metrics",
          "Conduct internal AIMS audits",
          "Perform management review of AIMS",
          "Evaluate AI system performance",
          "Document performance evaluation results",
        ],
        tips: [
          "Internal auditors should be independent and competent",
          "Management review should cover all required inputs",
          "Document decisions and actions from reviews",
        ],
        platformLinks: [
          { name: "Audit Findings", path: "/audit-findings" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
      {
        id: "step-6",
        title: "Certification Audit Preparation",
        description: "Prepare for ISO 42001 certification audit process.",
        checklistItems: [
          "Select accredited certification body",
          "Prepare Stage 1 documentation package",
          "Address Stage 1 audit findings",
          "Prepare evidence for Stage 2 audit",
          "Complete corrective actions for certification",
        ],
        tips: [
          "Choose certifiers with AI and tech sector experience",
          "Stage 1 is documentation-focused, Stage 2 tests implementation",
          "Minor nonconformities can delay but not prevent certification",
        ],
        platformLinks: [
          { name: "Auditor Workspace", path: "/auditor-workspace" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
    ],
  },
  {
    id: "ai-model-risk-management",
    name: "AI Model Risk Management",
    description: "Best practices for managing risks associated with AI and machine learning models in production environments.",
    category: "ai-governance",
    estimatedTime: "2 weeks",
    difficulty: "intermediate",
    icon: Bot,
    frameworks: ["SR 11-7", "NIST AI RMF", "EU AI Act"],
    businessTypes: ["FinTech", "AI/ML Provider", "Banking", "Insurance"],
    steps: [
      {
        id: "step-1",
        title: "Model Inventory & Documentation",
        description: "Create comprehensive AI model inventory with detailed documentation.",
        checklistItems: [
          "Inventory all production AI models",
          "Document model purpose and business context",
          "Record training data and methodology",
          "Document model architecture and parameters",
          "Identify model owners and stakeholders",
        ],
        tips: [
          "Include shadow IT and departmental models",
          "Version control model documentation",
          "Track model lineage and dependencies",
        ],
        platformLinks: [
          { name: "AI Governance Dashboard", path: "/ai-governance" },
          { name: "Policy Management", path: "/policies" },
        ],
      },
      {
        id: "step-2",
        title: "Model Validation Framework",
        description: "Establish model validation and testing framework.",
        checklistItems: [
          "Define model validation criteria and thresholds",
          "Implement pre-deployment testing procedures",
          "Create holdout testing methodology",
          "Establish challenger model processes",
          "Document validation results and decisions",
        ],
        tips: [
          "Validation should be independent from development",
          "Test on representative data samples",
          "Document assumptions and limitations",
        ],
        platformLinks: [
          { name: "Audit Findings", path: "/audit-findings" },
          { name: "Evidence Library", path: "/evidence-library" },
        ],
      },
      {
        id: "step-3",
        title: "Production Monitoring",
        description: "Implement ongoing model monitoring in production.",
        checklistItems: [
          "Deploy model performance monitoring",
          "Implement data drift detection",
          "Create concept drift alerting",
          "Monitor for adversarial inputs",
          "Track model usage and outcomes",
        ],
        tips: [
          "Alert on significant performance degradation",
          "Compare to baseline established during validation",
          "Document monitoring thresholds and rationale",
        ],
        platformLinks: [
          { name: "Runtime Monitoring", path: "/runtime-monitoring" },
          { name: "AI Governance Dashboard", path: "/ai-governance" },
        ],
      },
      {
        id: "step-4",
        title: "Model Lifecycle Management",
        description: "Manage the complete AI model lifecycle including retirement.",
        checklistItems: [
          "Define model retirement criteria",
          "Create model update and retraining procedures",
          "Establish model rollback capabilities",
          "Document model change management",
          "Plan for model succession",
        ],
        tips: [
          "Archival models may have regulatory retention requirements",
          "Test rollback procedures before needed",
          "Version control all model artifacts",
        ],
        platformLinks: [
          { name: "AI Governance Dashboard", path: "/ai-governance" },
          { name: "Policy Management", path: "/policies" },
        ],
      },
    ],
  },
  {
    id: "ai-ethics-implementation",
    name: "AI Ethics & Responsible AI",
    description: "Implement ethical AI practices and responsible AI principles across your organization.",
    category: "ai-governance",
    estimatedTime: "2 weeks",
    difficulty: "intermediate",
    icon: Brain,
    frameworks: ["EU AI Act", "NIST AI RMF", "IEEE 7000"],
    businessTypes: ["AI/ML Provider", "Enterprise", "SaaS", "FinTech"],
    steps: [
      {
        id: "step-1",
        title: "Ethics Framework Development",
        description: "Develop organizational AI ethics framework and principles.",
        checklistItems: [
          "Define organizational AI ethics principles",
          "Create AI ethics review board or committee",
          "Develop AI ethics decision framework",
          "Establish escalation paths for ethical concerns",
          "Document ethical boundaries and no-go zones",
        ],
        tips: [
          "Involve diverse perspectives in ethics development",
          "Align with organizational values and culture",
          "Consider industry-specific ethical considerations",
        ],
        platformLinks: [
          { name: "Policy Management", path: "/policies" },
          { name: "AI Governance Dashboard", path: "/ai-governance" },
        ],
      },
      {
        id: "step-2",
        title: "Fairness & Bias Mitigation",
        description: "Implement fairness testing and bias mitigation for AI systems.",
        checklistItems: [
          "Define fairness metrics for each AI system",
          "Implement bias testing across protected groups",
          "Deploy bias detection tools and dashboards",
          "Create bias mitigation procedures",
          "Document fairness testing results and actions",
        ],
        tips: [
          "Fairness definitions vary by use case and jurisdiction",
          "Test for both disparate treatment and impact",
          "Include intersectional analysis",
        ],
        platformLinks: [
          { name: "AI Governance Dashboard", path: "/ai-governance" },
          { name: "Controls Library", path: "/controls-library" },
        ],
      },
      {
        id: "step-3",
        title: "Transparency & Explainability",
        description: "Implement AI transparency and explainability capabilities.",
        checklistItems: [
          "Assess explainability requirements by use case",
          "Deploy appropriate explainability methods",
          "Create user-facing transparency disclosures",
          "Implement decision audit trails",
          "Document AI decision factors and weights",
        ],
        tips: [
          "Explainability needs vary by audience and use case",
          "Combine local and global explanation methods",
          "Balance transparency with model security",
        ],
        platformLinks: [
          { name: "Audit Log", path: "/audit-log" },
          { name: "AI Governance Dashboard", path: "/ai-governance" },
        ],
      },
      {
        id: "step-4",
        title: "AI Ethics Training",
        description: "Deploy AI ethics training and awareness program.",
        checklistItems: [
          "Develop AI ethics training curriculum",
          "Train AI developers on responsible AI practices",
          "Train business users on AI limitations",
          "Create role-specific ethics training",
          "Track training completion and effectiveness",
        ],
        tips: [
          "Include real-world case studies and scenarios",
          "Update training as regulations evolve",
          "Make training engaging and practical",
        ],
        platformLinks: [
          { name: "Training Center", path: "/training" },
          { name: "Policy Management", path: "/policies" },
        ],
      },
    ],
  },
];

interface CompletionState {
  [playbookId: string]: {
    [stepId: string]: string[];
  };
}

export default function Playbooks() {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedPlaybook, setSelectedPlaybook] = useState<Playbook | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [completionState, setCompletionState] = useState<CompletionState>(() => {
    const saved = localStorage.getItem("playbook-completion");
    return saved ? JSON.parse(saved) : {};
  });
  
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const filter = params.get("filter");
    if (filter) {
      setSearchQuery(filter.replace(/-/g, " "));
      const matchingPlaybook = playbooks.find(
        (p) =>
          p.id.toLowerCase().includes(filter.toLowerCase()) ||
          p.name.toLowerCase().includes(filter.replace(/-/g, " ").toLowerCase())
      );
      if (matchingPlaybook) {
        setSelectedPlaybook(matchingPlaybook);
        setSheetOpen(true);
      }
    }
  }, [location]);

  const saveCompletion = (state: CompletionState) => {
    setCompletionState(state);
    localStorage.setItem("playbook-completion", JSON.stringify(state));
  };

  const toggleChecklistItem = (playbookId: string, stepId: string, item: string) => {
    const newState = { ...completionState };
    if (!newState[playbookId]) {
      newState[playbookId] = {};
    }
    if (!newState[playbookId][stepId]) {
      newState[playbookId][stepId] = [];
    }
    
    const items = newState[playbookId][stepId];
    const index = items.indexOf(item);
    if (index > -1) {
      items.splice(index, 1);
    } else {
      items.push(item);
    }
    
    saveCompletion(newState);
  };

  const isItemCompleted = (playbookId: string, stepId: string, item: string): boolean => {
    return completionState[playbookId]?.[stepId]?.includes(item) || false;
  };

  const getPlaybookProgress = (playbook: Playbook): number => {
    const totalItems = playbook.steps.reduce((acc, step) => acc + step.checklistItems.length, 0);
    if (totalItems === 0) return 0;
    
    const completedItems = playbook.steps.reduce((acc, step) => {
      return acc + (completionState[playbook.id]?.[step.id]?.length || 0);
    }, 0);
    
    return Math.round((completedItems / totalItems) * 100);
  };

  const getStepProgress = (playbookId: string, step: PlaybookStep): number => {
    const totalItems = step.checklistItems.length;
    if (totalItems === 0) return 0;
    const completedItems = completionState[playbookId]?.[step.id]?.length || 0;
    return Math.round((completedItems / totalItems) * 100);
  };

  const filteredPlaybooks = useMemo(() => {
    return playbooks.filter((playbook) => {
      if (categoryFilter !== "all" && playbook.category !== categoryFilter) {
        return false;
      }
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          playbook.name.toLowerCase().includes(query) ||
          playbook.description.toLowerCase().includes(query) ||
          (playbook.frameworks || []).some((f) => f.toLowerCase().includes(query)) ||
          (playbook.businessTypes || []).some((b) => b.toLowerCase().includes(query))
        );
      }
      return true;
    });
  }, [categoryFilter, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: playbooks.length };
    playbooks.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, []);

  const openPlaybook = (playbook: Playbook) => {
    setSelectedPlaybook(playbook);
    setSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Compliance Playbooks</h1>
          <p className="text-muted-foreground">
            Step-by-step tactical guides for blockchain compliance tasks
          </p>
        </div>
        <Badge variant="secondary" data-testid="badge-playbook-count">
          {playbooks.length} Playbooks Available
        </Badge>
      </div>

      <Tabs value={categoryFilter} onValueChange={setCategoryFilter} className="w-full">
        <TabsList className="flex flex-wrap h-auto gap-1 bg-transparent p-0" data-testid="tabs-category-filter">
          <TabsTrigger
            value="all"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            data-testid="tab-all"
          >
            All ({categoryCounts.all})
          </TabsTrigger>
          {Object.entries(categoryConfig).map(([key, config]) => {
            const IconComponent = config.icon;
            return (
              <TabsTrigger
                key={key}
                value={key}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-1"
                data-testid={`tab-${key}`}
              >
                <IconComponent className="h-3 w-3" />
                {config.name} ({categoryCounts[key] || 0})
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search playbooks by name, framework, or business type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-playbooks"
          />
        </div>
        <Badge variant="outline" data-testid="badge-filtered-count">
          {filteredPlaybooks.length} playbook{filteredPlaybooks.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredPlaybooks.map((playbook) => {
          const IconComponent = playbook.icon;
          const categoryInfo = categoryConfig[playbook.category];
          const progress = getPlaybookProgress(playbook);
          
          return (
            <Card
              key={playbook.id}
              className="flex flex-col cursor-pointer hover-elevate"
              onClick={() => openPlaybook(playbook)}
              data-testid={`button-start-playbook-${playbook.id}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2 rounded-md bg-primary/10">
                    <IconComponent className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className={categoryInfo.color}>
                      {categoryInfo.name}
                    </Badge>
                    <Badge variant="outline" className={difficultyColors[playbook.difficulty]}>
                      {playbook.difficulty}
                    </Badge>
                  </div>
                </div>
                <CardTitle className="text-base mt-2">{playbook.name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {playbook.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-end gap-3">
                <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {playbook.estimatedTime}
                  </div>
                  <div className="flex items-center gap-1">
                    <Target className="h-3 w-3" />
                    {playbook.steps.length} steps
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {(playbook.frameworks || []).slice(0, 2).map((framework) => (
                    <Badge key={framework} variant="secondary" className="text-xs">
                      {framework}
                    </Badge>
                  ))}
                  {(playbook.frameworks || []).length > 2 && (
                    <Badge variant="secondary" className="text-xs">
                      +{(playbook.frameworks || []).length - 2}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {(playbook.businessTypes || []).slice(0, 2).map((type) => (
                    <Badge key={type} variant="outline" className="text-xs">
                      {type}
                    </Badge>
                  ))}
                  {(playbook.businessTypes || []).length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{(playbook.businessTypes || []).length - 2}
                    </Badge>
                  )}
                </div>
                {progress > 0 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-1" />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredPlaybooks.length === 0 && (
        <Card className="p-8 text-center">
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No playbooks found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </Card>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto" data-testid="sheet-playbook-detail">
          {selectedPlaybook && (
            <>
              <SheetHeader className="pb-4">
                <div className="flex items-start gap-3">
                  <div className="p-3 rounded-md bg-primary/10">
                    <selectedPlaybook.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <SheetTitle className="text-xl" data-testid="text-playbook-title">
                      {selectedPlaybook.name}
                    </SheetTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedPlaybook.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap mt-4">
                  <Badge variant="outline" className={categoryConfig[selectedPlaybook.category].color}>
                    {categoryConfig[selectedPlaybook.category].name}
                  </Badge>
                  <Badge variant="outline" className={difficultyColors[selectedPlaybook.difficulty]}>
                    {selectedPlaybook.difficulty}
                  </Badge>
                  <Badge variant="secondary">
                    <Clock className="h-3 w-3 mr-1" />
                    {selectedPlaybook.estimatedTime}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 flex-wrap mt-2">
                  {(selectedPlaybook.frameworks || []).map((framework) => (
                    <Badge key={framework} variant="secondary" className="text-xs">
                      {framework}
                    </Badge>
                  ))}
                </div>
                <div className="mt-4 space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Overall Progress</span>
                    <span className="font-medium">{getPlaybookProgress(selectedPlaybook)}%</span>
                  </div>
                  <Progress value={getPlaybookProgress(selectedPlaybook)} className="h-2" />
                </div>
              </SheetHeader>

              <Separator className="my-4" />

              <ScrollArea className="h-[calc(100vh-320px)]">
                <div className="space-y-6 pr-4">
                  {selectedPlaybook.steps.map((step, index) => {
                    const stepProgress = getStepProgress(selectedPlaybook.id, step);
                    const isComplete = stepProgress === 100;
                    
                    return (
                      <div key={step.id} className="space-y-3" data-testid={`step-${step.id}`}>
                        <div className="flex items-start gap-3">
                          <div className={`flex items-center justify-center h-8 w-8 rounded-full text-sm font-medium ${
                            isComplete 
                              ? "bg-green-500/10 text-green-600 dark:text-green-400" 
                              : "bg-muted text-muted-foreground"
                          }`}>
                            {isComplete ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              index + 1
                            )}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium">{step.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              {step.description}
                            </p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {stepProgress}%
                          </Badge>
                        </div>

                        <div className="ml-11 space-y-4">
                          <div className="space-y-2">
                            {step.checklistItems.map((item, itemIndex) => {
                              const isChecked = isItemCompleted(selectedPlaybook.id, step.id, item);
                              return (
                                <div
                                  key={itemIndex}
                                  className="flex items-start gap-2"
                                  data-testid={`checklist-item-${step.id}-${itemIndex}`}
                                >
                                  <Checkbox
                                    id={`${step.id}-${itemIndex}`}
                                    checked={isChecked}
                                    onCheckedChange={() => 
                                      toggleChecklistItem(selectedPlaybook.id, step.id, item)
                                    }
                                    data-testid={`checkbox-${step.id}-${itemIndex}`}
                                  />
                                  <label
                                    htmlFor={`${step.id}-${itemIndex}`}
                                    className={`text-sm cursor-pointer ${
                                      isChecked ? "line-through text-muted-foreground" : ""
                                    }`}
                                  >
                                    {item}
                                  </label>
                                </div>
                              );
                            })}
                          </div>

                          {step.tips && step.tips.length > 0 && (
                            <div className="bg-yellow-500/10 dark:bg-yellow-500/5 rounded-md p-3">
                              <div className="flex items-center gap-2 text-sm font-medium text-yellow-700 dark:text-yellow-400 mb-2">
                                <Lightbulb className="h-4 w-4" />
                                Tips
                              </div>
                              <ul className="space-y-1">
                                {step.tips.map((tip, tipIndex) => (
                                  <li key={tipIndex} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <ChevronRight className="h-3 w-3 mt-1 flex-shrink-0" />
                                    {tip}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {step.resources && step.resources.length > 0 && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm font-medium">
                                <ExternalLink className="h-4 w-4" />
                                Resources
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                {step.resources.map((resource, resourceIndex) => (
                                  <Button
                                    key={resourceIndex}
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    data-testid={`button-resource-${step.id}-${resourceIndex}`}
                                  >
                                    <a href={resource.url} target="_blank" rel="noopener noreferrer">
                                      {resource.name}
                                      <ExternalLink className="h-3 w-3 ml-1" />
                                    </a>
                                  </Button>
                                ))}
                              </div>
                            </div>
                          )}

                          {step.platformLinks && step.platformLinks.length > 0 && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm font-medium">
                                <Link2 className="h-4 w-4" />
                                Platform Tools
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                {step.platformLinks.map((link, linkIndex) => (
                                  <Button
                                    key={linkIndex}
                                    variant="secondary"
                                    size="sm"
                                    asChild
                                    data-testid={`button-platform-link-${step.id}-${linkIndex}`}
                                  >
                                    <a href={link.path}>
                                      {link.name}
                                      <ChevronRight className="h-3 w-3 ml-1" />
                                    </a>
                                  </Button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {index < selectedPlaybook.steps.length - 1 && (
                          <Separator className="mt-4" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
