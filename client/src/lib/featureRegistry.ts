import {
  LayoutDashboard, FileText, Database, Key, GraduationCap, FileCheck, Shield, AlertTriangle,
  BookOpen, Workflow, Bot, Brain, Rocket, Activity, ClipboardCheck, Building2, Cookie, Target,
  Home, FolderOpen, Scale, Cog, PieChart, Globe, Calendar, Link2, Users, HelpCircle, Compass,
  Zap, Settings, TrendingUp, FileCode, ClipboardList, FileSearch, Gavel, Siren, ShieldCheck,
  Lock, UserCheck, Fingerprint, MapPin, Landmark, Building, FileX, BarChart3, Laptop, Blocks,
  ScrollText, Handshake, ScanSearch, HeartHandshake, UserCog, Coins, ImageIcon, Wallet,
  ArrowLeftRight, Layers, Network, FlaskConical, Calculator, Award, Vote, MessageSquare,
  ArrowUpCircle, Droplet, Gift, Eye, Radio, Cpu, CheckCircle2, Search, Mail, Route, RefreshCw,
  Package, Bell
} from "lucide-react";

export type FeatureDomain = 
  | "blockchain_web3"
  | "program_core" 
  | "automation_intelligence" 
  | "governance_evidence"
  | "system_services";

export type FeatureCluster = 
  // Blockchain & Web3 Clusters (4 hubs - consolidated)
  | "mica_licensing"      // MiCA/CASP regulatory licensing workflow
  | "token_assets"        // Token launches, airdrops, NFTs, DeFi assets
  | "protocol_security"   // Smart contract audits, protocol security, DeFi risk playbooks
  | "vasp_crossborder"   // Travel rule, VASP, cross-border, chain integrations
  | "privacy_infra"      // Crypto-shredding, ZK, L2, privacy tech, analytics
  // Program Core Clusters (4 hubs)
  | "rights_ops" | "policy_consent" | "third_party" | "program_ops"
  // Automation & Intelligence Clusters (2 hubs)
  | "ai_automation" | "intel_analytics"
  // Governance & Evidence Clusters (3 hubs - consolidated)
  | "audit_evidence" | "journeys" | "regulatory_legal" | "enterprise_security"
  // System Clusters
  | "settings" | "support";

export interface Feature {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  url: string;
  icon: any;
  domain: FeatureDomain;
  cluster: FeatureCluster;
  keywords: string[];
  premium?: boolean;
  new?: boolean;
  commandActions?: string[];
}

export const featureRegistry: Feature[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // GETTING STARTED
  // ═══════════════════════════════════════════════════════════════════════════
  { id: "client_onboarding_wizard", title: "Client Onboarding", shortTitle: "Onboarding", description: "Guided setup wizard for new organizations", url: "/onboarding", icon: Rocket, domain: "program_core", cluster: "journeys", keywords: ["onboarding", "setup", "wizard", "getting started", "checklist"], new: true },

  // ═══════════════════════════════════════════════════════════════════════════
  // BLOCKCHAIN & WEB3 (4 hubs, 14 features - consolidated from 35)
  // ═══════════════════════════════════════════════════════════════════════════
  
  // ─── HUB 1: MiCA & CASP Licensing ─────────────────────────────────────────
  { id: "mica_dora", title: "MiCA & DORA", shortTitle: "MiCA/DORA", description: "EU crypto regulation compliance hub", url: "/mica-dora", icon: Landmark, domain: "blockchain_web3", cluster: "mica_licensing", keywords: ["mica", "dora", "eu", "regulation", "crypto", "casp", "incident", "article19", "sla"] },
  { id: "casp_licensing", title: "CASP Licensing", shortTitle: "CASP", description: "Crypto asset service provider licensing workflow", url: "/casp-licensing", icon: Award, domain: "blockchain_web3", cluster: "mica_licensing", keywords: ["casp", "licensing", "mica", "provider", "application"] },
  { id: "mica_white_papers", title: "MiCA White Papers", shortTitle: "White Papers", description: "MiCA-compliant white paper generation", url: "/mica-white-paper", icon: FileText, domain: "blockchain_web3", cluster: "mica_licensing", keywords: ["mica", "white", "paper", "token", "disclosure", "art"] },
  { id: "stablecoin_reserves", title: "Stablecoin Reserves (EMT/ART)", shortTitle: "Stablecoins", description: "MiCA reserve attestation and audit", url: "/stablecoin-reserves", icon: Wallet, domain: "blockchain_web3", cluster: "mica_licensing", keywords: ["stablecoin", "reserves", "attestation", "emt", "art", "audit"] },
  { id: "market_surveillance", title: "Market Surveillance (MAR)", shortTitle: "Surveillance", description: "Market abuse detection under MiCA/MAR", url: "/market-abuse", icon: Eye, domain: "blockchain_web3", cluster: "mica_licensing", keywords: ["market", "abuse", "surveillance", "manipulation", "mar", "mica"] },
  { id: "bsa_aml", title: "BSA/AML Compliance", shortTitle: "BSA/AML", description: "Bank Secrecy Act and anti-money laundering compliance for digital asset intermediaries", url: "/bsa-aml", icon: Shield, domain: "blockchain_web3", cluster: "mica_licensing", keywords: ["bsa", "aml", "anti-money", "laundering", "kyc", "cdd", "edd", "sar", "sanctions", "fincen", "clarity"], new: true },
  
  // ─── HUB 2: Token & Digital Assets ─────────────────────────────────────────
  { id: "token_launch", title: "Token Launch Compliance", shortTitle: "Token Launch", description: "IDO/ICO/IEO securities and MiCA compliance", url: "/token-launch", icon: Rocket, domain: "blockchain_web3", cluster: "token_assets", keywords: ["token", "launch", "ido", "ico", "ieo", "securities", "howey"], new: true },
  { id: "nft_compliance", title: "NFT Compliance", shortTitle: "NFT", description: "NFT marketplace and royalty compliance", url: "/nft-compliance", icon: ImageIcon, domain: "blockchain_web3", cluster: "token_assets", keywords: ["nft", "marketplace", "token", "royalty", "creator", "airdrop", "distribution"] },
  { id: "defi_compliance", title: "DeFi Protocol Compliance", shortTitle: "DeFi", description: "Decentralized finance and DAO governance compliance", url: "/defi-compliance", icon: Coins, domain: "blockchain_web3", cluster: "token_assets", keywords: ["defi", "decentralized", "finance", "protocol", "amm", "dao", "governance", "voting", "proposal"] },
  
  // ─── HUB 3: Protocol Security & DeFi Risk (playbook-based merged) ─────────
  { id: "smart_contracts", title: "Smart Contract Audit", shortTitle: "SC Audits", description: "Smart contract security audit management and blockchain audit readiness", url: "/smart-contract-audit", icon: FileCode, domain: "blockchain_web3", cluster: "protocol_security", keywords: ["smart-contract", "audit", "security", "code", "solidity", "certik", "hacken", "quantstamp", "readiness"], premium: true },
  { id: "protocol_playbooks", title: "Protocol Security Playbooks", shortTitle: "Protocol", description: "Runtime monitoring, upgrades, oracles, and bridge security controls", url: "/playbooks?filter=protocol-security", icon: Shield, domain: "blockchain_web3", cluster: "protocol_security", keywords: ["runtime", "monitor", "protocol", "upgrade", "proxy", "oracle", "chainlink", "bridge", "cross-chain", "wormhole", "layerzero"] },
  { id: "defi_risk_playbooks", title: "DeFi Risk Playbooks", shortTitle: "DeFi Risk", description: "MEV protection, flash loan defense, governance attacks, and liquidity controls", url: "/playbooks?filter=defi-risk", icon: Zap, domain: "blockchain_web3", cluster: "protocol_security", keywords: ["mev", "protection", "flash", "loan", "governance", "attack", "liquidity", "pool", "amm", "frontrun", "sandwich"] },
  
  // ─── HUB 4: VASP & Cross-Border (consolidated from 4→1) ──────────────────
  { id: "vasp_travel_rule", title: "VASP & Travel Rule", shortTitle: "VASP", description: "Travel rule messaging, cross-border transfers, VASP consortium, and chain integrations", url: "/travel-rule", icon: Radio, domain: "blockchain_web3", cluster: "vasp_crossborder", keywords: ["travel", "rule", "fatf", "vasp", "trp", "ivms101", "cross-border", "transfer", "international", "sanctions", "consortium", "network", "chain", "integration", "chainalysis", "elliptic"] },
  
  // ─── Privacy & Infrastructure ──────────────────────────────────────────────
  { id: "crypto_shredding", title: "Crypto-Shredding (GDPR)", shortTitle: "Crypto-Shredding", description: "GDPR-compliant cryptographic data erasure", url: "/crypto-shredding", icon: Key, domain: "blockchain_web3", cluster: "privacy_infra", keywords: ["crypto", "shredding", "gdpr", "erasure", "right-to-be-forgotten"], new: true },
  { id: "privacy_infra_playbooks", title: "Privacy & Infra Playbooks", shortTitle: "Privacy Infra", description: "L2 controls, ZK attestation, proof of reserves, restaking, and bridge monitoring", url: "/playbooks?filter=privacy-infra", icon: Fingerprint, domain: "blockchain_web3", cluster: "privacy_infra", keywords: ["l2", "layer2", "rollup", "zk", "zero-knowledge", "proof", "reserves", "restaking", "eigenlayer", "bridge", "monitoring"] },
  { id: "blockchain_analytics", title: "Blockchain Analytics", shortTitle: "Analytics", description: "On-chain privacy analytics, monitoring, and unified metrics dashboard", url: "/blockchain-analytics", icon: BarChart3, domain: "blockchain_web3", cluster: "privacy_infra", keywords: ["blockchain", "privacy", "analytics", "tornado", "mixers", "aggregate", "dashboard", "metrics"] },
  { id: "blockchain_hub", title: "Crypto Shredding", shortTitle: "Crypto Shredding", description: "Cryptographic data destruction and blockchain compliance", url: "/crypto-shredding", icon: Blocks, domain: "blockchain_web3", cluster: "privacy_infra", keywords: ["blockchain", "hub", "crypto", "web3", "central", "overview", "shredding"] },

  // ═══════════════════════════════════════════════════════════════════════════
  // PROGRAM CORE (4 hubs, 9 features - consolidated from 12)
  // ═══════════════════════════════════════════════════════════════════════════
  
  // ─── HUB 1: Rights Operations ──────────────────────────────────────────────
  { id: "dsars", title: "DSAR Management", shortTitle: "DSARs", description: "Data Subject Access Request workflow", url: "/dsar", icon: FileSearch, domain: "program_core", cluster: "rights_ops", keywords: ["dsar", "request", "subject", "rights", "access", "gdpr", "ccpa"] },
  { id: "privacy_complaints", title: "Complaint Tracking", shortTitle: "Complaints", description: "Privacy complaint management and escalation (SOC 2 P8.1/P8.9/P8.10)", url: "/privacy-complaints", icon: FileSearch, domain: "program_core", cluster: "rights_ops", keywords: ["complaint", "privacy", "escalation", "soc2", "p8", "tracking", "resolution"] },
  { id: "retention_schedules", title: "Retention Schedules", shortTitle: "Retention", description: "Data retention schedule management and enforcement (SOC 2 P5.1-P5.4)", url: "/retention-schedules", icon: FileSearch, domain: "program_core", cluster: "rights_ops", keywords: ["retention", "schedule", "disposal", "purge", "enforcement", "soc2", "p5"] },
  { id: "data_corrections", title: "Correction Propagation", shortTitle: "Corrections", description: "Data correction propagation to third parties (SOC 2 P7.4)", url: "/data-correction-propagation", icon: FileSearch, domain: "program_core", cluster: "rights_ops", keywords: ["correction", "propagation", "third-party", "notification", "soc2", "p7"] },
  { id: "privacy_portal", title: "Privacy Portal", shortTitle: "Portal", description: "Customer-facing privacy portal", url: "/privacy-portal-admin", icon: Laptop, domain: "program_core", cluster: "rights_ops", keywords: ["portal", "public", "customer", "self-service"] },
  
  // ─── HUB 2: Policy & Consent ──────────────────────────────────────────────
  { id: "policies", title: "Policy Workspace", shortTitle: "Policies", description: "Policy management with BYOK versioning", url: "/policy-workspace", icon: FileText, domain: "program_core", cluster: "policy_consent", keywords: ["policy", "document", "gdpr", "ccpa", "workspace", "byok"] },
  { id: "consent", title: "Consent Hub", shortTitle: "Consent", description: "Consent and cookie management", url: "/consent-hub", icon: CheckCircle2, domain: "program_core", cluster: "policy_consent", keywords: ["consent", "preferences", "opt-in", "opt-out", "cookie"] },
  
  // ─── HUB 3: Third-Party Risk (consolidated from 3→1) ─────────────────────
  { id: "third_party_risk", title: "Third-Party Risk Operations", shortTitle: "TPRM", description: "Vendor inventory, due diligence, custody arrangements, RACI matrices, and continuous monitoring", url: "/vendor-management?tab=third-party", icon: Building2, domain: "program_core", cluster: "third_party", keywords: ["vendor", "supplier", "third-party", "tprm", "risk", "assessment", "due-diligence", "custody", "outsourcing", "raci", "responsibility", "allocation", "contract", "obligation"] },
  
  // ─── HUB 4: Program Operations ────────────────────────────────────────────
  { id: "program_operations", title: "Program Operations", shortTitle: "Operations", description: "Reports, compliance calendar, and operational dashboards", url: "/reports", icon: PieChart, domain: "program_core", cluster: "program_ops", keywords: ["report", "analytics", "dashboard", "chart", "calendar", "deadline", "schedule", "operations"] },
  { id: "data_landscape", title: "Data Landscape", shortTitle: "Data", description: "Data inventory, mapping, and discovery", url: "/data-inventory", icon: Database, domain: "program_core", cluster: "program_ops", keywords: ["data", "inventory", "mapping", "catalog", "discovery", "scan", "pii"] },
  { id: "incident_hub", title: "Incident Hub", shortTitle: "Incidents", description: "Unified incident and breach management with GDPR, MiCA/DORA, and ISO response workflows", url: "/incident-hub", icon: Siren, domain: "program_core", cluster: "program_ops", keywords: ["incident", "breach", "response", "alert", "command", "containment", "post-mortem", "gdpr", "notification", "sla", "mica", "dora", "article19", "iso"] },
  { id: "training_competence", title: "Training & Competence", shortTitle: "Training", description: "Compliance training, security awareness, and competence tracking", url: "/training", icon: GraduationCap, domain: "program_core", cluster: "program_ops", keywords: ["training", "education", "course", "learn", "center", "security", "awareness", "phishing", "competence", "matrix", "skills", "gap"] },
  { id: "healthcare_governance", title: "Healthcare Compliance Officer", shortTitle: "Healthcare", description: "HIPAA compliance command center for healthcare compliance officers — obligations tracker, safeguard status, workforce compliance, ePHI data map, BAA management, breach notification playbook, and cross-framework coverage", url: "/healthcare-governance", icon: HeartHandshake, domain: "governance_evidence", cluster: "regulatory_legal", keywords: ["hipaa", "healthcare", "ephi", "phi", "breach", "notification", "baa", "business associate", "covered entity", "health", "medical", "hospital", "clinic", "hhs", "ocr", "compliance officer", "privacy officer", "security officer"] },

  // ═══════════════════════════════════════════════════════════════════════════
  // AUTOMATION & INTELLIGENCE (2 hubs, 5 features - unchanged)
  // ═══════════════════════════════════════════════════════════════════════════
  
  // ─── HUB 1: AI & Automation ────────────────────────────────────────────────
  { id: "operations_center", title: "Operations Command Center", shortTitle: "Ops Center", description: "Unified AI & automation operations dashboard", url: "/operations-center", icon: Activity, domain: "automation_intelligence", cluster: "ai_automation", keywords: ["operations", "command", "center", "dashboard", "agents", "automation", "queue", "workflows"], new: true },
  { id: "ai_copilot", title: "Halo", shortTitle: "Halo", description: "AI compliance guide", url: "/ai-assistant", icon: Bot, domain: "automation_intelligence", cluster: "ai_automation", keywords: ["ai", "assistant", "chat", "help", "ask", "halo", "guide", "automate"] },
  { id: "ai_governance", title: "AI Governance", shortTitle: "AI Gov", description: "EU AI Act compliance and AI risk management", url: "/ai-governance", icon: Brain, domain: "automation_intelligence", cluster: "ai_automation", keywords: ["ai", "governance", "eu", "act", "risk"] },
  { id: "automation_studio", title: "Automation Studio", shortTitle: "Automation", description: "Workflow builder and automation center", url: "/automation-hub?tab=studio", icon: Workflow, domain: "automation_intelligence", cluster: "ai_automation", keywords: ["workflow", "automation", "builder", "design", "studio"] },
  
  // ─── HUB 2: Intelligence & Analytics ──────────────────────────────────────
  { id: "compliance_command_center", title: "Compliance Command Center", shortTitle: "Command Center", description: "Shadow Auditor (CCM), Integration Pulse, Auto-Mapping Engine, Predictive Risk Radar, Policy Synthesizer, and AI Evidence Agents", url: "/compliance-command-center", icon: Activity, domain: "automation_intelligence", cluster: "intel_analytics", keywords: ["command", "center", "ccm", "shadow", "auditor", "pulse", "mapping", "predictive", "radar", "policy", "synthesizer", "agents", "evidence", "continuous", "monitoring"], new: true },
  { id: "ai_verification_hub", title: "AI Verification Hub", shortTitle: "AI Verification", description: "Triple-Lock Verification Architecture — guardrails, cross-model peer review, human approval, explainable AI, sandbox dry runs, algorithmic impact assessments, and multi-sig evidence anchoring", url: "/ai-verification-hub", icon: Shield, domain: "automation_intelligence", cluster: "intel_analytics", keywords: ["verification", "triple-lock", "explainable", "xai", "sandbox", "algorithmic", "impact", "multi-sig", "anchoring", "guardrail", "peer-review", "human-in-loop", "trust"], new: true },
  { id: "regulatory_intelligence", title: "Regulatory Intelligence", shortTitle: "Reg Intel", description: "Regulatory monitoring, predictions, and knowledge graph", url: "/regulatory-intelligence", icon: Activity, domain: "automation_intelligence", cluster: "intel_analytics", keywords: ["regulatory", "intelligence", "changes", "updates", "monitor", "predictive", "forecast", "knowledge", "graph"] },
  { id: "compliance_analytics", title: "Compliance Analytics", shortTitle: "Analytics", description: "Privacy linting, maturity scoring, and benchmarks", url: "/maturity-assessment", icon: Target, domain: "automation_intelligence", cluster: "intel_analytics", keywords: ["linter", "code", "check", "validate", "maturity", "assessment", "score", "benchmark", "analytics"] },

  // ═══════════════════════════════════════════════════════════════════════════
  // GOVERNANCE & EVIDENCE (3 hubs, 16 features - consolidated from 35)
  // ═══════════════════════════════════════════════════════════════════════════
  
  // ─── HUB 1: Audit & Evidence (consolidated) ──────────────────────────────
  { id: "audit_hub", title: "Audit Hub", shortTitle: "Audit Hub", description: "Unified audit readiness, findings, pre-flight checks, stage 2 readiness, and package export", url: "/audit-readiness", icon: Target, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["audit", "readiness", "score", "gap", "dashboard", "preparation", "checklist", "blockers", "findings", "review", "management", "pre-flight", "scan", "export", "package", "stage 2", "certification"], new: true },
  { id: "evidence_hub", title: "Evidence Hub", shortTitle: "Evidence", description: "Evidence repository, automated collection, snapshots with cryptographic attestation", url: "/evidence-library", icon: FolderOpen, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["evidence", "library", "repository", "document", "automation", "collect", "capture", "snapshot", "hash", "attestation", "blockchain", "integrity", "schedule", "scoring"], premium: true },
  { id: "controls_risk", title: "Controls & Risk Hub", shortTitle: "Controls", description: "Controls library, effectiveness testing, risk register, treatment plans, and compliance program", url: "/enterprise-controls", icon: ShieldCheck, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["controls", "library", "enterprise", "soc2", "gdpr", "iso", "framework", "effectiveness", "testing", "evidence", "risk", "assessment", "register", "matrix", "treatment", "residual", "program", "roadmap", "comprehensive", "questionnaire", "maturity"] },
  { id: "remediation_capa", title: "Remediation & CAPA", shortTitle: "Remediation", description: "Corrective action tracking with root cause analysis and effectiveness verification", url: "/remediation-dashboard", icon: AlertTriangle, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["remediation", "corrective", "action", "tracking", "soc2", "capa", "preventive", "root", "cause", "nonconformity"] },
  { id: "internal_audit", title: "Internal Audit", shortTitle: "Int. Audit", description: "Internal audit planning, scheduling, execution, and findings management", url: "/internal-audit-program", icon: ClipboardCheck, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["internal", "audit", "program", "schedule", "findings", "9.2", "auditor", "independence", "plan", "scope"] },
  { id: "auditor_portal", title: "Auditor Portal", shortTitle: "Auditors", description: "Third-party auditor workspace and ratings", url: "/auditor-workspace", icon: ClipboardCheck, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["auditor", "workspace", "portal", "third-party", "scorecard", "rating", "review"] },
  
  // ─── ISO 27001/27701 Certification Artifacts ──────────────────────────────
  { id: "soa", title: "Statement of Applicability", shortTitle: "SoA", description: "ISO 27001 Annex A Statement of Applicability with control selection and justification", url: "/statement-of-applicability", icon: ClipboardList, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["statement", "applicability", "soa", "annex", "control", "selection", "27001"], new: true },
  { id: "management_review", title: "Management Review", shortTitle: "Mgmt Review", description: "ISO 27001 Clause 9.3 management review minutes with decisions and action tracking", url: "/management-review", icon: Users, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["management", "review", "minutes", "decisions", "actions", "9.3", "leadership"], new: true },
  { id: "iso_clause_mapping", title: "ISO Clause Mapping", shortTitle: "Clause Map", description: "ISO 27001/27701 clause-to-evidence mapping with compliance status tracking", url: "/iso-clause-mapping", icon: FileCode, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["iso", "clause", "mapping", "27001", "27701", "evidence", "compliance", "gap"], new: true },
  { id: "asset_register", title: "Asset Register", shortTitle: "Assets", description: "ISO 27001 Annex A.5.9 information asset inventory with classification and ownership", url: "/asset-register", icon: Database, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["asset", "register", "inventory", "classification", "ownership", "information"], new: true },
  { id: "continual_improvement", title: "Continual Improvement", shortTitle: "Improvement", description: "ISO 27001 Clause 10.1 continual improvement register with effectiveness measurement", url: "/continual-improvement", icon: TrendingUp, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["continual", "improvement", "10.1", "effectiveness", "metrics", "kpi"], new: true },
  { id: "communication_register", title: "Communication Register", shortTitle: "Communications", description: "ISO 27001 Clause 7.4 internal and external communication planning and records", url: "/communication-register", icon: Bell, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["communication", "register", "internal", "external", "7.4", "stakeholder"], new: true },
  { id: "compliance_governance", title: "Compliance Governance", shortTitle: "Governance", description: "Dependency inventory, business continuity targets, audit integrity, and data classification", url: "/compliance-governance", icon: ShieldCheck, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["governance", "dependency", "business continuity", "audit", "classification", "third-party", "vendor"] },
  { id: "governance_signoff", title: "Governance Sign-Off", shortTitle: "Sign-Off", description: "Executive and board-level governance sign-off tracking for audit and certification milestones", url: "/halogate-admin/governance-signoff", icon: FileCheck, domain: "governance_evidence", cluster: "audit_evidence", keywords: ["governance", "sign-off", "signoff", "approval", "executive", "board", "certification", "milestone"], new: true },

  // ─── HUB 2: Certification & Journeys (consolidated from 2→1) ─────────────
  { id: "certification_hub", title: "Certification Hub", shortTitle: "Certifications", description: "Readiness paths, playbooks, certification tracking, and recurring compliance processes", url: "/readiness-paths", icon: Route, domain: "governance_evidence", cluster: "journeys", keywords: ["readiness", "path", "journey", "compliance", "blockchain", "playbook", "guide", "process", "workflow", "certification", "tracking", "soc2", "iso"], premium: true },
  
  // ─── HUB 3: Regulatory & Legal ────────────────────────────────────────────
  { id: "regulatory_ops", title: "Regulatory Operations", shortTitle: "Reg Ops", description: "Regulator relationships, automated filings, export packages, and regional compliance", url: "/regulator-submissions", icon: HeartHandshake, domain: "governance_evidence", cluster: "regulatory_legal", keywords: ["regulatory", "liaison", "relationship", "regulator", "submissions", "filing", "report", "exports", "package", "lgpd", "brazil", "apac", "dpdpa", "india", "regional", "global", "privacy"] },
  { id: "whistleblower", title: "Whistleblower Portal", shortTitle: "Whistleblower", description: "Anonymous compliance reporting", url: "/whistleblower", icon: MessageSquare, domain: "governance_evidence", cluster: "regulatory_legal", keywords: ["whistleblower", "anonymous", "report", "compliance"] },
  
  // ─── HUB 4: Enterprise Security ───────────────────────────────────────────
  { id: "sox_compliance", title: "SOX Compliance", shortTitle: "SOX", description: "Sarbanes-Oxley compliance and controls", url: "/sox-compliance", icon: Scale, domain: "governance_evidence", cluster: "enterprise_security", keywords: ["sox", "sarbanes", "oxley", "financial", "controls", "itgc", "section404"], new: true },
  { id: "change_management", title: "Change Management", shortTitle: "Changes", description: "Change advisory board and change control", url: "/change-management", icon: RefreshCw, domain: "governance_evidence", cluster: "enterprise_security", keywords: ["change", "management", "cab", "itil", "advisory", "control"] },
  { id: "vulnerability_management", title: "Vulnerability Management", shortTitle: "Vuln Mgmt", description: "Vulnerability scanning and remediation tracking", url: "/vulnerability-management", icon: Shield, domain: "governance_evidence", cluster: "enterprise_security", keywords: ["vulnerability", "scanning", "cve", "remediation", "patching", "security"] },
  { id: "bcdr_testing", title: "BCDR Testing", shortTitle: "BCDR", description: "Business continuity and disaster recovery testing", url: "/bcdr-testing", icon: RefreshCw, domain: "governance_evidence", cluster: "enterprise_security", keywords: ["bcdr", "disaster", "recovery", "continuity", "drp", "bcp", "testing"] },
  { id: "physical_security", title: "Physical Security", shortTitle: "Physical", description: "Physical access controls, facility security, and cloud provider shared responsibility mapping", url: "/physical-security", icon: Building2, domain: "governance_evidence", cluster: "enterprise_security", keywords: ["physical", "security", "access", "facility", "datacenter", "badge", "evidence", "cloud", "aws", "provider", "shared responsibility"] },
  { id: "cyber_insurance", title: "Cyber Insurance", shortTitle: "Insurance", description: "Cyber insurance policy management and claims", url: "/cyber-insurance", icon: ShieldCheck, domain: "governance_evidence", cluster: "enterprise_security", keywords: ["cyber", "insurance", "policy", "coverage", "claims", "premium"] },

  // ═══════════════════════════════════════════════════════════════════════════
  // SYSTEM SERVICES
  // ═══════════════════════════════════════════════════════════════════════════
  
  { id: "settings", title: "Settings", shortTitle: "Settings", description: "System configuration", url: "/settings", icon: Settings, domain: "system_services", cluster: "settings", keywords: ["settings", "config", "preferences"] },
  { id: "access_control", title: "Access Control (IAM)", shortTitle: "IAM", description: "Identity and access management", url: "/access-control", icon: UserCog, domain: "system_services", cluster: "settings", keywords: ["iam", "access", "identity", "permissions", "roles", "users"] },
  { id: "support", title: "Support", shortTitle: "Help", description: "Get help and support", url: "/support", icon: HelpCircle, domain: "system_services", cluster: "support", keywords: ["support", "help", "contact", "ticket"] },
  { id: "playbook", title: "Implementation Playbook", shortTitle: "Playbook", description: "Getting started guide", url: "/implementation-playbook", icon: BookOpen, domain: "system_services", cluster: "support", keywords: ["playbook", "implementation", "guide", "start"] },
  { id: "manual", title: "Operations Manual", shortTitle: "Manual", description: "Customer operations manual", url: "/customer-portal-manual", icon: FileText, domain: "system_services", cluster: "support", keywords: ["manual", "operations", "documentation", "guide"] },
];

// Domain metadata
export const domainMeta: Record<FeatureDomain, { title: string; description: string; icon: any; color: string }> = {
  blockchain_web3: {
    title: "Blockchain & Web3",
    description: "Native blockchain compliance and crypto-shredding",
    icon: Blocks,
    color: "cyan"
  },
  program_core: {
    title: "Privacy & Data Rights",
    description: "DSARs, consent, policies, data inventory, and incident response",
    icon: Shield,
    color: "blue"
  },
  automation_intelligence: {
    title: "AI & Automation",
    description: "Halo, governance, workflow automation, and analytics",
    icon: Brain,
    color: "purple"
  },
  governance_evidence: {
    title: "Audit & Certification",
    description: "Audit readiness, evidence, controls, certifications, and regulatory filings",
    icon: Gavel,
    color: "emerald"
  },
  system_services: {
    title: "System",
    description: "Settings and support",
    icon: Settings,
    color: "slate"
  }
};

// Cluster metadata
export const clusterMeta: Record<FeatureCluster, { title: string; domain: FeatureDomain }> = {
  // Blockchain & Web3 Hubs
  mica_licensing: { title: "MiCA & CASP Licensing", domain: "blockchain_web3" },
  token_assets: { title: "Token & Digital Assets", domain: "blockchain_web3" },
  protocol_security: { title: "Protocol Security & DeFi Risk", domain: "blockchain_web3" },
  vasp_crossborder: { title: "VASP & Cross-Border", domain: "blockchain_web3" },
  privacy_infra: { title: "Privacy & Infrastructure", domain: "blockchain_web3" },
  // Program Core
  rights_ops: { title: "Rights Operations", domain: "program_core" },
  policy_consent: { title: "Policy & Consent", domain: "program_core" },
  third_party: { title: "Third-Party Risk", domain: "program_core" },
  program_ops: { title: "Program Operations", domain: "program_core" },
  // Automation & Intelligence
  ai_automation: { title: "AI & Automation", domain: "automation_intelligence" },
  intel_analytics: { title: "Intelligence & Analytics", domain: "automation_intelligence" },
  // Governance & Evidence
  audit_evidence: { title: "Audit & Evidence", domain: "governance_evidence" },
  journeys: { title: "Certification & Journeys", domain: "governance_evidence" },
  enterprise_security: { title: "Enterprise Security", domain: "governance_evidence" },
  regulatory_legal: { title: "Regulatory & Legal", domain: "governance_evidence" },
  // System
  settings: { title: "Settings", domain: "system_services" },
  support: { title: "Support", domain: "system_services" }
};

// Helper functions
export function getFeaturesByDomain(domain: FeatureDomain): Feature[] {
  return featureRegistry.filter(f => f.domain === domain);
}

export function getFeaturesByCluster(cluster: FeatureCluster): Feature[] {
  return featureRegistry.filter(f => f.cluster === cluster);
}

export function searchFeatures(query: string): Feature[] {
  const q = query.toLowerCase();
  return featureRegistry.filter(f => 
    f.title.toLowerCase().includes(q) ||
    f.shortTitle.toLowerCase().includes(q) ||
    f.description.toLowerCase().includes(q) ||
    f.keywords.some(k => k.includes(q))
  );
}

export function getNewFeatures(): Feature[] {
  return featureRegistry.filter(f => f.new);
}

export function getPremiumFeatures(): Feature[] {
  return featureRegistry.filter(f => f.premium);
}
