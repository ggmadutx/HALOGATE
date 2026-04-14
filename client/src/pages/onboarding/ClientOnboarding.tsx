import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
 Select,
 SelectContent,
 SelectItem,
 SelectTrigger,
 SelectValue} from "@/components/ui/select";
import { Link } from "wouter";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Building2,
  Shield,
  FileCheck,
  Users,
  Loader2,
  PartyPopper,
  AlertTriangle,
  XCircle,
  Scale,
  Plus,
  Trash2,
  Mail,
  HelpCircle,
  FileText,
  ChevronDown,
  BookOpen,
  Bot,
  Zap,
  Target,
  TrendingUp,
  Award,
  Briefcase,
  Cpu,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ROLE_ACCESS_MATRIX, isShadowRole } from "@shared/roleAccessMatrix";
import type { ClientOnboardingChecklist } from "@shared/schema-onboarding";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import { getRiskTextColor } from "@/lib/colorUtils";

// ─── Step registry ────────────────────────────────────────────────────────────
// To add, remove, or reorder steps: edit this array only.
// Each step owns its id, UI metadata, validation logic, and render function.
// The layout and navigation code below is fully generic.

interface StepDefinition {
  id: keyof StepData;
  title: string;
  icon: React.ElementType;
  description: string;
  validate: (data: StepData, riskQuestions: typeof RISK_QUESTIONS) => string | null;
  render: (
    stepData: StepData,
    update: <K extends keyof StepData>(step: K, field: keyof StepData[K], value: any) => void,
    toggle: <K extends keyof StepData>(step: K, field: keyof StepData[K], item: string) => void,
  ) => React.ReactNode;
}

const STEP_DEFINITIONS: StepDefinition[] = [
  {
    id: "org_profile",
    title: "Organization Profile",
    icon: Building2,
    description: "Tell us about your company and industry — this helps us tailor compliance requirements to your business context.",
    validate: ({ org_profile: d }) => {
      if (!d.companyName.trim()) return "Company name is required";
      if (!d.industry) return "Please select an industry";
      if (!d.companySize) return "Please select company size";
      if (!d.orgType) return "Please select your organization type";
      return null;
    },
    render: (sd, update, toggle) => (
      <OrgProfileStep
        data={sd.org_profile}
        update={(f, v) => update("org_profile", f, v)}
        toggle={(f, i) => toggle("org_profile", f, i)}
      />
    ),
  },
  {
    id: "regulatory_scope",
    title: "Regulatory Scoping",
    icon: Scale,
    description: "Define which regulations apply to you. Operating in the EU? You need GDPR. Handling crypto? You need MiCA/DORA. We'll identify all applicable requirements.",
    validate: ({ regulatory_scope: d }) => {
      if (d.jurisdictions.length === 0) return "Please select at least one jurisdiction";
      if (d.selectedFrameworks.length === 0) return "Please select at least one framework";
      return null;
    },
    render: (sd, update, toggle) => (
      <RegulatoryScopeStep
        data={sd.regulatory_scope}
        orgData={sd.org_profile}
        update={(f, v) => update("regulatory_scope", f, v)}
        toggle={(f, i) => toggle("regulatory_scope", f, i)}
      />
    ),
  },
  {
    id: "compliance_program",
    title: "Compliance Program Setup",
    icon: Shield,
    description: "Describe where your compliance program stands today. This becomes your baseline — we build your roadmap from here.",
    validate: ({ compliance_program: d }) => {
      if (!d.maturityLevel) return "Please select your current maturity level";
      if (d.priorityAreas.length === 0) return "Please select at least one priority area";
      if (!d.timeline) return "Please select a timeline";
      return null;
    },
    render: (sd, update, toggle) => (
      <ComplianceProgramStep
        data={sd.compliance_program}
        update={(f, v) => update("compliance_program", f, v)}
        toggle={(f, i) => toggle("compliance_program", f, i)}
      />
    ),
  },
  {
    id: "target_state",
    title: "Compliance Target State",
    icon: Target,
    description: "Define where you want to be. Choose your certification goals and target maturity so we can generate your compliance roadmap.",
    validate: ({ target_state: d }) => {
      if (!d.targetMaturityLevel) return "Please select your target maturity level";
      if (d.certificationGoals.length === 0) return "Please select at least one certification goal";
      if (!d.businessDriver) return "Please select your primary business driver";
      if (!d.targetTimeline) return "Please select a target timeline";
      return null;
    },
    render: (sd, update, toggle) => (
      <TargetStateStep
        data={sd.target_state}
        currentMaturity={sd.compliance_program.maturityLevel}
        orgType={sd.org_profile.orgType}
        selectedFrameworks={sd.regulatory_scope.selectedFrameworks}
        update={(f, v) => update("target_state", f, v)}
        toggle={(f, i) => toggle("target_state", f, i)}
      />
    ),
  },
  {
    id: "initial_assessment",
    title: "Risk Assessment",
    icon: AlertTriangle,
    description: "Quick assessment of your current compliance posture. We'll identify gaps and prioritize the most critical risks.",
    validate: ({ initial_assessment: d }, riskQuestions) => {
      const answered = Object.values(d.answers).filter((v) => v !== null).length;
      if (answered < riskQuestions.length) return "Please answer all risk assessment questions";
      return null;
    },
    render: (sd, update) => (
      <RiskAssessmentStep
        data={sd.initial_assessment}
        update={(f, v) => update("initial_assessment", f, v)}
      />
    ),
  },
  {
    id: "evidence_setup",
    title: "Evidence Setup",
    icon: FileCheck,
    description: "Set up where you'll collect evidence of compliance. This helps you demonstrate compliance to auditors and regulators.",
    validate: ({ evidence_setup: d }) => {
      if (!d.collectionMethod) return "Please select an evidence collection method";
      if (d.evidenceTypes.length === 0) return "Please select at least one evidence type";
      return null;
    },
    render: (sd, update, toggle) => (
      <EvidenceSetupStep
        data={sd.evidence_setup}
        update={(f, v) => update("evidence_setup", f, v)}
        toggle={(f, i) => toggle("evidence_setup", f, i)}
      />
    ),
  },
  {
    id: "team_setup",
    title: "Team Configuration",
    icon: Users,
    description: "Invite your team members and assign roles. Delegate compliance responsibilities so everyone knows their part.",
    validate: () => null,
    render: (sd, update) => (
      <TeamSetupStep
        data={sd.team_setup}
        update={(f, v) => update("team_setup", f, v)}
      />
    ),
  },
];

const INDUSTRIES = [
  // Traditional Enterprise
  "Financial Services", "Banking", "Insurance", "Asset Management",
  "Healthcare", "Pharmaceuticals", "Life Sciences",
  "Technology", "Software / SaaS", "Managed Services / MSSP",
  "Manufacturing", "Aerospace & Defense", "Automotive",
  "Telecommunications", "Energy & Utilities", "Oil & Gas",
  "Retail & E-Commerce", "Consumer Goods", "Hospitality & Travel",
  "Real Estate", "Construction",
  "Government & Public Sector", "Education", "Non-Profit",
  "Legal Services", "Professional Services", "Accounting & Audit",
  "Media & Entertainment", "Transportation & Logistics",
  // Digital Asset / Fintech
  "Blockchain / Crypto", "Digital Asset Exchange", "DeFi Protocol",
  "NFT / Web3", "Stablecoin Issuer", "Crypto Custody",
  "Payments / Fintech", "Lending & Credit", "Wealth Management",
];

const ORG_TYPES = [
  {
    value: "traditional_enterprise",
    label: "Traditional Enterprise",
    icon: Briefcase,
    description: "Established business in finance, healthcare, tech, manufacturing, or another regulated industry.",
    hint: "SOC 2, ISO 27001, HIPAA, PCI DSS — your path to customer trust and audit readiness.",
  },
  {
    value: "digital_asset",
    label: "Digital Asset / Crypto-Native",
    icon: Cpu,
    description: "Exchange, DeFi protocol, stablecoin issuer, VASP, or other blockchain-native business.",
    hint: "MiCA, DORA, FSCA, FinCEN — your path to regulatory authorization and market access.",
  },
  {
    value: "hybrid",
    label: "Hybrid (Both)",
    icon: TrendingUp,
    description: "Traditional financial institution or tech company expanding into digital assets.",
    hint: "You need both enterprise and crypto-native compliance tracks. We cover both.",
  },
];

const CERTIFICATION_GOALS = [
  // Enterprise-first (door-openers per the product vision)
  { id: "soc2_type1", label: "SOC 2 Type I", category: "enterprise", description: "Point-in-time audit of your security controls — fastest path to enterprise trust." },
  { id: "soc2_type2", label: "SOC 2 Type II", category: "enterprise", description: "12-month operational audit — required by most enterprise procurement teams." },
  { id: "iso27001", label: "ISO 27001 Certification", category: "enterprise", description: "International standard for information security management systems." },
  { id: "iso27701", label: "ISO 27701 Certification", category: "enterprise", description: "Privacy extension to ISO 27001 — demonstrates GDPR/CCPA alignment." },
  { id: "hipaa_attestation", label: "HIPAA Attestation", category: "enterprise", description: "Required for any business handling US protected health information." },
  { id: "pci_dss", label: "PCI DSS Compliance", category: "enterprise", description: "Mandatory for businesses storing, processing, or transmitting card data." },
  { id: "nist_csf", label: "NIST CSF Alignment", category: "enterprise", description: "Widely required by US federal contractors and financial institutions." },
  { id: "fedramp", label: "FedRAMP Authorization", category: "enterprise", description: "Required to sell cloud services to the US federal government." },
  // Digital asset / regulatory
  { id: "mica_casp", label: "MiCA CASP Authorization", category: "crypto", description: "EU authorization to operate as a Crypto-Asset Service Provider." },
  { id: "dora_compliance", label: "DORA Compliance", category: "crypto", description: "EU digital operational resilience requirements for financial entities." },
  { id: "fsca_license", label: "FSCA License (South Africa)", category: "crypto", description: "Authorization from South Africa's Financial Sector Conduct Authority." },
  { id: "vasp_fincen", label: "FinCEN VASP Registration", category: "crypto", description: "US federal registration as a virtual asset service provider." },
  { id: "genius_act", label: "GENIUS Act (Stablecoin)", category: "crypto", description: "US stablecoin compliance framework readiness." },
  // Privacy
  { id: "gdpr_readiness", label: "GDPR Readiness", category: "privacy", description: "Demonstrate compliance with EU General Data Protection Regulation." },
  { id: "ccpa_cpra", label: "CCPA/CPRA Compliance", category: "privacy", description: "California Consumer Privacy Act compliance program." },
  { id: "ndpa", label: "NDPA Compliance (Nigeria)", category: "privacy", description: "Nigeria Data Protection Act 2023 compliance." },
];

const BUSINESS_DRIVERS = [
  { value: "customer_demand", label: "Customer / Procurement Requirement", description: "Enterprise customers are asking for evidence of compliance before signing contracts." },
  { value: "regulatory_mandate", label: "Regulatory Mandate", description: "A regulator or licensing authority requires this of your business." },
  { value: "investor_requirement", label: "Investor / Board Requirement", description: "Investors or the board have mandated a compliance program as part of growth." },
  { value: "market_expansion", label: "New Market Entry", description: "You're entering a new geography or regulated market segment." },
  { value: "incident_response", label: "Post-Incident Remediation", description: "Responding to a security incident, breach, or audit finding." },
  { value: "competitive_differentiation", label: "Competitive Differentiation", description: "Compliance certifications are a sales advantage in your market." },
  { value: "proactive", label: "Proactive Program Build", description: "Building the right foundation before it becomes urgent." },
];

const TARGET_MATURITY_LEVELS = [
  { value: "basic", label: "Documented Baseline", description: "Policies written, key risks identified, basic controls in place." },
  { value: "intermediate", label: "Audit-Ready Program", description: "Documented controls, regular reviews, ready for Type I audit." },
  { value: "advanced", label: "Continuous Compliance", description: "Automated evidence, continuous monitoring, Type II / certification ready." },
  { value: "optimized", label: "Optimized & Certified", description: "Fully certified, board-level reporting, proactive regulatory engagement." },
];

const COMPANY_SIZES = [
 { value: "1-10", label: "1-10 employees" },
 { value: "11-50", label: "11-50 employees" },
 { value: "51-200", label: "51-200 employees" },
 { value: "201-1000", label: "201-1,000 employees" },
 { value: "1001+", label: "1,001+ employees" },
];

const FRAMEWORKS = [
 { id: "iso27001", label: "ISO 27001", description: "Information security management systems", category: "security" as const },
 { id: "iso27701", label: "ISO 27701", description: "Privacy Information Management System", category: "privacy" as const },
 { id: "gdpr", label: "GDPR", description: "EU General Data Protection Regulation", category: "privacy" as const },
 { id: "mica", label: "MiCA", description: "Markets in Crypto-Assets Regulation", category: "regulatory" as const },
 { id: "soc2", label: "SOC 2", description: "Service Organization Control 2", category: "security" as const },
 { id: "hipaa", label: "HIPAA", description: "Health Insurance Portability and Accountability Act", category: "privacy" as const },
 { id: "pci_dss", label: "PCI DSS", description: "Payment Card Industry Data Security Standard", category: "security" as const },
 { id: "nist", label: "NIST CSF", description: "Cybersecurity Framework", category: "security" as const },
 { id: "ccpa", label: "CCPA/CPRA", description: "California Consumer Privacy Act", category: "privacy" as const },
 { id: "dora", label: "DORA", description: "Digital Operational Resilience Act", category: "regulatory" as const },
 { id: "casp_esma", label: "CASP/ESMA", description: "Crypto-Asset Service Provider Regulation", category: "regulatory" as const },
 { id: "genius_act", label: "GENIUS Act", description: "US Stablecoin Regulation Framework", category: "financial" as const },
 { id: "occ_banking", label: "OCC Banking", description: "Office of Comptroller of Currency Standards", category: "financial" as const },
 { id: "ndpa", label: "NDPA", description: "Nigeria Data Protection Act 2023", category: "privacy" as const },
 { id: "popia", label: "POPIA", description: "South Africa Protection of Personal Information Act", category: "privacy" as const },
 { id: "ke_dpa", label: "Kenya DPA", description: "Kenya Data Protection Act 2019", category: "privacy" as const },
 { id: "ng_sec_vasp", label: "Nigeria SEC VASP", description: "SEC ARIP Registration for Virtual Asset Providers", category: "regulatory" as const },
 { id: "za_fsca", label: "FSCA Crypto", description: "South Africa Financial Sector Conduct Authority", category: "regulatory" as const },
];

const JURISDICTIONS = [
 { id: "eu", label: "European Union", frameworks: ["gdpr", "mica", "dora", "casp_esma"] },
 { id: "us", label: "United States", frameworks: ["soc2", "hipaa", "ccpa", "nist", "genius_act", "occ_banking"] },
 { id: "us_enterprise_quickstart", label: "US Enterprise Quick-Start (SOC 2, ISO, HIPAA)", frameworks: ["soc2", "iso27001", "hipaa", "nist"] },
 { id: "uk", label: "United Kingdom", frameworks: ["iso27001", "iso27701", "gdpr"] },
 { id: "singapore", label: "Singapore (MAS)", frameworks: ["iso27001", "iso27701"] },
 { id: "hong_kong", label: "Hong Kong (SFC/HKMA)", frameworks: ["iso27001", "iso27701"] },
 { id: "japan", label: "Japan (FSA/JFSA)", frameworks: ["iso27001", "iso27701"] },
 { id: "australia", label: "Australia (ASIC)", frameworks: ["iso27001", "iso27701"] },
 { id: "brazil", label: "Brazil (CVM)", frameworks: ["iso27001", "gdpr"] },
 { id: "canada", label: "Canada (CSA/OSFI)", frameworks: ["iso27001", "soc2", "iso27701"] },
 { id: "south_korea", label: "South Korea (FSC)", frameworks: ["iso27001", "iso27701"] },
 { id: "uae", label: "UAE (VARA/DFSA)", frameworks: ["iso27001", "casp_esma"] },
 { id: "cayman_islands", label: "Cayman Islands", frameworks: ["iso27001", "occ_banking"] },
 { id: "bermuda", label: "Bermuda (BMA)", frameworks: ["iso27001", "casp_esma"] },
 { id: "nigeria", label: "Nigeria (SEC/NDPC)", frameworks: ["ndpa", "ng_sec_vasp", "iso27001"] },
 { id: "south_africa", label: "South Africa (FSCA/InfoReg)", frameworks: ["popia", "za_fsca", "iso27001"] },
 { id: "kenya", label: "Kenya (CBK/ODPC)", frameworks: ["ke_dpa", "iso27001"] },
 { id: "ghana", label: "Ghana (DPC)", frameworks: ["iso27001"] },
];

const MATURITY_LEVELS = [
 { value: "starting_fresh", label: "Starting Fresh", description: "No existing compliance program" },
 { value: "basic", label: "Basic Program", description: "Some policies and procedures in place" },
 { value: "intermediate", label: "Intermediate", description: "Documented program with regular reviews" },
 { value: "advanced", label: "Advanced", description: "Mature program with continuous monitoring" },
];

const PRIORITY_AREAS = [
 { value: "Data Protection", help: "Safeguard personal and sensitive data across your systems" },
 { value: "Access Control", help: "Manage who can access systems, data, and resources" },
 { value: "Incident Response", help: "Detect, respond to, and recover from security incidents" },
 { value: "Business Continuity", help: "Keep operations running during disruptions or disasters" },
 { value: "Vendor Management", help: "Assess and monitor third-party risk and compliance" },
 { value: "Asset Management", help: "Track and protect hardware, software, and data assets" },
 { value: "Network Security", help: "Protect network infrastructure from threats and intrusions" },
 { value: "Change Management", help: "Control and document changes to systems and processes" },
 { value: "Audit & Monitoring", help: "Continuously monitor systems and maintain audit trails" },
 { value: "Employee Training", help: "Educate staff on security policies and compliance duties" },
];

const FRAMEWORK_REQUIRED_DOCUMENTS: Record<string, { name: string; description: string }[]> = {
 iso27001: [
  { name: "Information Security Policy", description: "Your organization's overarching policy defining security objectives and commitments" },
  { name: "Risk Assessment Report", description: "Documented analysis of information security risks and how you plan to address them" },
  { name: "Statement of Applicability (SoA)", description: "List of all ISO 27001 controls with justification for which are included or excluded" },
  { name: "Asset Inventory", description: "Register of all information assets (systems, data, hardware) and their owners" },
  { name: "Business Continuity Plan", description: "Plan for maintaining operations during disruptions such as outages or disasters" },
  { name: "Access Control Policy", description: "Rules defining who can access what systems and data, and how access is granted" },
 ],
 iso27701: [
  { name: "Privacy Information Management Policy", description: "Policy describing how your organization manages personal data privacy" },
  { name: "Data Processing Records (ROPA)", description: "Record of all processing activities — what data you collect, why, and how" },
  { name: "Privacy Impact Assessment (PIA)", description: "Assessment of privacy risks when launching new products or processing activities" },
  { name: "Data Subject Rights Procedures", description: "Documented process for handling access, deletion, and correction requests" },
 ],
 gdpr: [
  { name: "Privacy Policy / Privacy Notice", description: "Public-facing document explaining how you collect and use personal data" },
  { name: "Data Processing Agreement (DPA)", description: "Contract with any third party that processes personal data on your behalf" },
  { name: "Record of Processing Activities (ROPA)", description: "Internal register of all data processing activities with purposes and legal bases" },
  { name: "Data Protection Impact Assessment (DPIA)", description: "Required for high-risk processing — assesses impact on individuals' privacy" },
  { name: "Cookie / Consent Policy", description: "Documentation of how you obtain and manage user consent for data collection" },
  { name: "Breach Notification Procedure", description: "Step-by-step plan for reporting data breaches within the 72-hour GDPR deadline" },
 ],
 mica: [
  { name: "White Paper / Digital Asset Description", description: "Detailed description of the digital asset, its technology, and associated risks" },
  { name: "Business Plan", description: "Description of how your digital asset service operates and generates revenue" },
  { name: "Governance Arrangements", description: "Documentation of internal governance, decision-making, and conflict-of-interest policies" },
  { name: "AML/KYC Policies", description: "Policies for customer identity verification and anti-money laundering compliance" },
  { name: "Reserve Asset Documentation", description: "Proof and audit of assets backing stablecoins or asset-referenced tokens" },
 ],
 soc2: [
  { name: "System Description", description: "Overview of your system boundaries, components, and how you deliver services" },
  { name: "Control Descriptions", description: "Documentation of each security control you have in place and how it works" },
  { name: "Risk Assessment", description: "Analysis of risks to your system and evidence of how those risks are managed" },
  { name: "Security Policies", description: "Written policies covering areas like access control, encryption, and incident response" },
  { name: "Monitoring Evidence", description: "Logs, dashboards, and reports showing that your controls are operating effectively" },
 ],
  hipaa: [
    { name: "HIPAA Privacy Policy", description: "Policy describing how you protect patient health information (PHI)" },
    { name: "Security Risk Assessment", description: "Documented evaluation of threats to electronic protected health information (ePHI)" },
    { name: "Business Associate Agreements (BAAs)", description: "Contracts with vendors who have access to protected health information (Staged in TPRM Hub)" },
    { name: "Workforce Training Records", description: "Evidence that staff have been trained on HIPAA requirements and data handling" },
    { name: "Breach Notification Procedures", description: "Plan for notifying affected individuals and HHS in the event of a breach" },
    { name: "Electronic PHI Safeguards", description: "Implementation of technical controls for ePHI (Passkeys, BYOK Encryption, Network Segmentation)" },
  ],
 pci_dss: [
  { name: "Self-Assessment Questionnaire (SAQ)", description: "Standardized form to evaluate your compliance with PCI DSS requirements" },
  { name: "Network Diagram", description: "Diagram showing how cardholder data flows through your systems and networks" },
  { name: "Vulnerability Scan Reports", description: "Results from approved scanning vendors (ASVs) testing for security weaknesses" },
  { name: "Encryption Documentation", description: "Evidence of how cardholder data is encrypted in transit and at rest" },
 ],
 nist: [
  { name: "Current Security Profile", description: "Assessment of your current cybersecurity posture mapped to NIST categories" },
  { name: "Target Security Profile", description: "Your desired cybersecurity state with gap analysis from the current profile" },
  { name: "Incident Response Plan", description: "Documented procedure for detecting, analyzing, and responding to cyber incidents" },
  { name: "Risk Register", description: "Catalog of identified cybersecurity risks with likelihood and impact ratings" },
 ],
 ccpa: [
  { name: "Privacy Policy (California-specific)", description: "Notice to California consumers about data collection and their rights" },
  { name: "Do Not Sell Page / Opt-Out Mechanism", description: "Mechanism allowing consumers to opt out of the sale of their personal information" },
  { name: "Data Inventory", description: "Catalog of what personal information you collect about California consumers" },
  { name: "DSAR Response Procedures", description: "Process for responding to consumer requests to access, delete, or correct their data" },
 ],
 dora: [
  { name: "ICT Risk Management Framework", description: "Framework for identifying and managing risks to your technology systems" },
  { name: "Digital Operational Resilience Testing Plan", description: "Plan for regularly testing your systems' ability to withstand disruptions" },
  { name: "Third-Party ICT Risk Policy", description: "Policy for managing risks from technology vendors and service providers" },
  { name: "Incident Classification & Reporting Procedures", description: "Criteria for classifying ICT incidents and reporting major ones to regulators" },
 ],
 casp_esma: [
  { name: "CASP Registration Application", description: "Formal application to register as a digital asset service provider" },
  { name: "Organizational Chart & Governance", description: "Structure showing management, compliance officers, and reporting lines" },
  { name: "Client Asset Safeguarding Policy", description: "How you protect and segregate client funds and digital assets" },
  { name: "Complaints Handling Procedure", description: "Process for receiving, tracking, and resolving client complaints" },
 ],
 genius_act: [
  { name: "Stablecoin Reserve Documentation", description: "Evidence of reserves backing your stablecoin — composition, valuation, and custody" },
  { name: "Redemption Policy", description: "Terms and process for holders to redeem stablecoins for underlying assets" },
  { name: "Monthly Reserve Attestation", description: "Regular third-party verification that reserves match outstanding stablecoin supply" },
 ],
 occ_banking: [
  { name: "Banking Charter Application", description: "Application materials for national bank charter or special-purpose charter" },
  { name: "Capital & Liquidity Plan", description: "Plan showing you have sufficient capital and liquidity to operate safely" },
  { name: "BSA/AML Compliance Program", description: "Program for Bank Secrecy Act compliance including suspicious activity monitoring" },
  { name: "Community Reinvestment Plan", description: "Plan demonstrating how you serve the financial needs of your community" },
 ],
 ndpa: [
  { name: "Data Protection Policy", description: "Policy describing how your organization protects personal data under Nigerian law" },
  { name: "Data Protection Impact Assessment", description: "Risk assessment for data processing activities that may affect Nigerian citizens" },
  { name: "Annual Data Audit Report", description: "Yearly report filed with NDPC summarizing your data processing activities" },
  { name: "Data Processing Agreement", description: "Contract with third parties who process personal data on your behalf" },
 ],
 popia: [
  { name: "POPIA Privacy Policy", description: "Notice to data subjects about how their personal information is processed" },
  { name: "Information Officer Registration", description: "Registration of your Information Officer with the South Africa Information Regulator" },
  { name: "PAIA Manual (Section 51)", description: "Manual required under PAIA describing what records your organization holds" },
  { name: "Consent Management Records", description: "Records of how and when consent was obtained from data subjects" },
 ],
 ke_dpa: [
  { name: "Data Protection Policy", description: "Policy complying with Kenya's Data Protection Act 2019 requirements" },
  { name: "Data Controller/Processor Registration", description: "Registration with Kenya's Office of the Data Protection Commissioner" },
  { name: "Data Protection Impact Assessment", description: "Assessment required before processing sensitive personal data" },
 ],
 ng_sec_vasp: [
  { name: "VASP Registration Application", description: "Application to Nigeria's SEC under the ARIP framework for virtual asset providers" },
  { name: "AML/CFT Compliance Program", description: "Anti-money laundering program meeting SEC and NFIU requirements" },
  { name: "Technology Risk Assessment", description: "Assessment of technology risks specific to your virtual asset operations" },
  { name: "Client Asset Segregation Policy", description: "Policy for keeping client assets separate from your own operational funds" },
 ],
 za_fsca: [
  { name: "FSCA License Application", description: "Application to South Africa's FSCA for authorization as a financial service provider" },
  { name: "Fit & Proper Requirements", description: "Evidence that key individuals meet FSCA's competence and integrity requirements" },
  { name: "Risk Management Plan", description: "Plan for managing financial, operational, and compliance risks" },
 ],
};


const RISK_QUESTIONS = [
 { id: "eu_data", question: "Do you process personal data of EU citizens?", riskWeight: 2 },
 { id: "blockchain", question: "Do you operate blockchain nodes or smart contracts?", riskWeight: 2 },
 { id: "security_team", question: "Do you have a dedicated security team?", riskWeight: -2 },
 { id: "documented_policies", question: "Do you currently have documented security policies?", riskWeight: -1 },
 { id: "data_breach", question: "Have you experienced a data breach in the past 12 months?", riskWeight: 3 },
 { id: "third_party", question: "Do you use third-party data processors?", riskWeight: 1 },
 { id: "incident_response", question: "Do you have an incident response plan?", riskWeight: -2 },
];

const EVIDENCE_METHODS = [
 { value: "manual", label: "Manual Upload", description: "Upload evidence documents manually" },
 { value: "integration", label: "Integration Sync", description: "Connect tools for automatic evidence collection" },
 { value: "hybrid", label: "Hybrid", description: "Combine manual uploads with automated integrations" },
];

const AVAILABLE_INTEGRATIONS = [
 "AWS", "Azure", "Google Cloud", "GitHub", "GitLab",
 "Jira", "Slack", "Microsoft 365", "Okta", "Datadog",
];

const EVIDENCE_TYPES = [
 "Security Policies", "Access Logs", "Penetration Test Reports",
 "Vulnerability Scans", "Training Records", "Incident Reports",
 "Business Continuity Plans", "Vendor Assessments", "Data Processing Records",
 "Encryption Certificates",
];

const TEAM_ROLES = Object.entries(ROLE_ACCESS_MATRIX)
 .filter(([role]) => !isShadowRole(role))
 .filter(([role]) => role !== "reseller_admin" && role !== "reseller_member")
 .map(([value, access]) => ({
  value,
  label: access.label,
 }));

interface StepData {
  org_profile: {
    companyName: string;
    industry: string;
    companySize: string;
    headquarters: string;
    orgType: string;
    handlesBlockchain: boolean;
    frameworks: string[];
  };
  regulatory_scope: {
    jurisdictions: string[];
    selectedFrameworks: string[];
  };
  compliance_program: {
    maturityLevel: string;
    priorityAreas: string[];
    timeline: string;
  };
  target_state: {
    targetMaturityLevel: string;
    certificationGoals: string[];
    businessDriver: string;
    targetTimeline: string;
  };
  initial_assessment: {
    answers: Record<string, boolean | null>;
  };
  evidence_setup: {
    collectionMethod: string;
    integrations: string[];
    evidenceTypes: string[];
  };
  team_setup: {
    members: { name: string; email: string; role: string }[];
    notifications: { email: boolean; slack: boolean; inApp: boolean };
  };
}

const defaultStepData: StepData = {
  org_profile: { companyName: "", industry: "", companySize: "", headquarters: "", orgType: "", handlesBlockchain: false, frameworks: [] },
  regulatory_scope: { jurisdictions: [], selectedFrameworks: [] },
  compliance_program: { maturityLevel: "", priorityAreas: [], timeline: "" },
  target_state: { targetMaturityLevel: "", certificationGoals: [], businessDriver: "", targetTimeline: "" },
  initial_assessment: { answers: {} },
  evidence_setup: { collectionMethod: "", integrations: [], evidenceTypes: [] },
  team_setup: { members: [], notifications: { email: true, slack: false, inApp: true } },
};

interface ChecklistResponse {
 steps: ClientOnboardingChecklist[];
 overallProgress: number;
 currentStep: string;
}

function getRiskScore(answers: Record<string, boolean | null>): { score: number; level: string; riskLevel: string } {
 let score = 50;
 for (const q of RISK_QUESTIONS) {
   const answer = answers[q.id];
   if (answer === true) score += q.riskWeight * 5;
   else if (answer === false) score -= q.riskWeight * 5;
 }
 score = Math.max(0, Math.min(100, score));
 if (score >= 70) return { score, level: "High Risk", riskLevel: "high" };
 if (score >= 40) return { score, level: "Medium Risk", riskLevel: "medium" };
 return { score, level: "Low Risk", riskLevel: "low" };
}

export default function ClientOnboarding() {
 const { toast } = useToast();
 const [currentStepIndex, setCurrentStepIndex] = useState(0);
 const [stepData, setStepData] = useState<StepData>(defaultStepData);
 const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
 const [showCelebration, setShowCelebration] = useState(false);

 const { data: checklist, isLoading, isError, refetch } = useQuery<ChecklistResponse>({
 queryKey: ["/api/client-onboarding/checklist"]});

 const initializeMutation = useMutation({
 mutationFn: () => apiRequest("POST", "/api/client-onboarding/initialize"),
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["/api/client-onboarding/checklist"] });
 toast({ title: "Onboarding Started", description: "Your onboarding checklist created." });
 },
 onError: () => {
 toast({ title: "Initialization Failed", description: "Could not start onboarding. Please try again.", variant: "destructive" });
 }});

 const completeMutation = useMutation({
 mutationFn: ({ stepId, metadata }: { stepId: string; metadata: any }) => apiRequest("POST", `/api/client-onboarding/steps/${stepId}/complete`, { metadata }),
 onSuccess: () => {
 queryClient.invalidateQueries({ queryKey: ["/api/client-onboarding/checklist"] });
 },
 onError: () => {
 toast({ title: "Save Failed", description: "Could not save step data. Please try again.", variant: "destructive" });
 }});

 useEffect(() => {
 if (checklist?.steps) {
 const completed = new Set<number>();
 checklist.steps.forEach((step) => {
 const idx = STEP_DEFINITIONS.findIndex((d) => d.id === step.stepId);
 if (idx >= 0 && step.status === "completed") {
 completed.add(idx);
 if (step.metadata) {
 const key = step.stepId as keyof StepData;
 setStepData((prev) => ({ ...prev, [key]: { ...prev[key], ...(step.metadata as any) } }));
 }
 }
 });
 setCompletedSteps(completed);
 if (checklist.currentStep) {
 const idx = STEP_DEFINITIONS.findIndex((d) => d.id === checklist.currentStep);
 if (idx >= 0 && !completed.has(idx)) setCurrentStepIndex(idx);
 }
 }
 }, [checklist]);

 const triggerConfetti = useCallback(() => {
 const duration = 3000;
 const end = Date.now() + duration;
 const frame = () => {
 confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 } });
 confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 } });
 if (Date.now() < end) requestAnimationFrame(frame);
 };
 frame();
 }, []);

 const updateStepField = useCallback(<K extends keyof StepData>(step: K, field: keyof StepData[K], value: any) => {
 setStepData((prev) => ({
 ...prev,
 [step]: { ...prev[step], [field]: value }}));
 }, []);

 const toggleArrayItem = useCallback(<K extends keyof StepData>(step: K, field: keyof StepData[K], item: string) => {
 setStepData((prev) => {
 const arr = (prev[step] as any)[field] as string[];
 const next = arr.includes(item) ? arr.filter((i: string) => i !== item) : [...arr, item];
 return { ...prev, [step]: { ...prev[step], [field]: next } };
 });
 }, []);

 const validateStep = useCallback((index: number): string | null => {
   return STEP_DEFINITIONS[index].validate(stepData, RISK_QUESTIONS);
 }, [stepData]);

 const saveCurrentStep = useCallback(async () => {
 const stepDef = STEP_DEFINITIONS[currentStepIndex];
 const stepId = stepDef.id as keyof StepData;
 const metadata = stepData[stepId];
 await completeMutation.mutateAsync({ stepId: stepDef.id, metadata });
 setCompletedSteps((prev) => new Set(prev).add(currentStepIndex));
 }, [currentStepIndex, stepData, completeMutation]);

 const handleNext = useCallback(async () => {
 const error = validateStep(currentStepIndex);
 if (error) {
 toast({ title: "Validation Error", description: error, variant: "destructive" });
 return;
 }
 try {
 await saveCurrentStep();
 if (currentStepIndex < STEP_DEFINITIONS.length - 1) {
 setCurrentStepIndex(currentStepIndex + 1);
 }
 } catch {
 // error already handled in mutation
 }
 }, [currentStepIndex, validateStep, saveCurrentStep, toast]);

 const handlePrev = useCallback(() => {
 if (currentStepIndex > 0) setCurrentStepIndex(currentStepIndex - 1);
 }, [currentStepIndex]);

 const handleComplete = useCallback(async () => {
 const error = validateStep(currentStepIndex);
 if (error) {
 toast({ title: "Validation Error", description: error, variant: "destructive" });
 return;
 }
 try {
 await saveCurrentStep();
 setShowCelebration(true);
 triggerConfetti();
 } catch {
 // error handled in mutation
 }
 }, [currentStepIndex, validateStep, saveCurrentStep, triggerConfetti, toast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full" data-testid="loading-state">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-full p-8" data-testid="error-state">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
            </div>
            <CardTitle>Failed to Load Onboarding</CardTitle>
            <CardDescription>We couldn't load your onboarding checklist. Please try again.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button onClick={() => refetch()} data-testid="button-retry-onboarding">Retry</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const steps = checklist?.steps || [];

  if (steps.length === 0) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="w-8 h-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-xl">Welcome to Halogate</CardTitle>
            <CardDescription className="mt-2">
              Let's build your compliance program. This takes about 10 minutes and sets up everything you need.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button
              onClick={() => initializeMutation.mutate()}
              disabled={initializeMutation.isPending}
              data-testid="button-initialize-onboarding"
              size="lg"
            >
              {initializeMutation.isPending
                ? <Loader2 className="w-4 h-4 animate-spin mr-2" />
                : <ArrowRight className="w-4 h-4 mr-2" />}
              Start Setup
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showCelebration) {
    return (
      <div className="flex items-center justify-center h-full p-8">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center animate-bounce">
                <PartyPopper className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
            <CardTitle className="text-2xl">Setup Complete!</CardTitle>
            <CardDescription className="text-base mt-2">
              Your organization is configured and your compliance program is ready to go.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/dashboard">
              <Button className="w-full" size="lg" data-testid="link-go-to-dashboard">
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/implementation-roadmap">
              <Button variant="outline" className="w-full">
                View Your Roadmap
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progressPercent = Math.round((completedSteps.size / STEP_DEFINITIONS.length) * 100);
  const isLastStep = currentStepIndex === STEP_DEFINITIONS.length - 1;
  const CurrentIcon = STEP_DEFINITIONS[currentStepIndex].icon;

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">

        {/* Page header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-onboarding-title">
              Organization Setup
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {progressPercent === 0
                ? "Complete each step to configure your compliance program."
                : progressPercent === 100
                ? "All steps complete — review below before finishing."
                : `${completedSteps.size} of ${STEP_DEFINITIONS.length} steps done`}
            </p>
          </div>
          <Badge variant="outline" className="shrink-0 text-xs">
            {progressPercent}% complete
          </Badge>
        </div>

        {/* Progress bar */}
        <Progress value={progressPercent} className="h-1.5" data-testid="progress-onboarding" />

        {/* Step indicators */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {STEP_DEFINITIONS.map((step, idx) => {
            const isCompleted = completedSteps.has(idx);
            const isCurrent = idx === currentStepIndex;
            const StepIcon = step.icon;
            return (
              <button
                key={step.id}
                onClick={() => setCurrentStepIndex(idx)}
                data-testid={`step-indicator-${step.id}`}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-all shrink-0 border",
                  isCurrent
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : isCompleted
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                    : "bg-muted/50 text-muted-foreground border-transparent hover:border-border hover:text-foreground"
                )}
              >
                <div className="flex items-center justify-center w-5 h-5 rounded-full shrink-0">
                  {isCompleted
                    ? <Check className="w-3.5 h-3.5" />
                    : <span className="text-xs font-bold">{idx + 1}</span>}
                </div>
                <span className="hidden lg:inline">{step.title}</span>
                <span className="lg:hidden font-medium">{idx + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Step card */}
        <Card className="shadow-sm">
          <CardHeader className="pb-4 border-b border-border">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <CurrentIcon className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-lg">{STEP_DEFINITIONS[currentStepIndex].title}</CardTitle>
                  <Badge variant="secondary" className="text-xs font-normal">
                    Step {currentStepIndex + 1} of {STEP_DEFINITIONS.length}
                  </Badge>
                </div>
                <CardDescription className="mt-1 text-sm leading-relaxed">
                  {STEP_DEFINITIONS[currentStepIndex].description}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            {STEP_DEFINITIONS[currentStepIndex].render(stepData, updateStepField, toggleArrayItem)}

            {/* Navigation */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
              <Button
                variant="outline"
                onClick={handlePrev}
                disabled={currentStepIndex === 0 || completeMutation.isPending}
                data-testid="button-onboarding-prev"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              <div className="flex items-center gap-1.5">
                {STEP_DEFINITIONS.map((_, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      idx === currentStepIndex
                        ? "w-6 bg-primary"
                        : completedSteps.has(idx)
                        ? "w-1.5 bg-emerald-500"
                        : "w-1.5 bg-border"
                    )}
                  />
                ))}
              </div>

              {isLastStep ? (
                <Button
                  onClick={handleComplete}
                  disabled={completeMutation.isPending}
                  data-testid="button-onboarding-complete"
                >
                  {completeMutation.isPending
                    ? <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    : <Check className="w-4 h-4 mr-2" />}
                  Complete Setup
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={completeMutation.isPending}
                  data-testid="button-onboarding-next"
                >
                  {completeMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function OrgProfileStep({ data, update, toggle }: {
  data: StepData["org_profile"];
  update: (f: keyof StepData["org_profile"], v: any) => void;
  toggle: (f: keyof StepData["org_profile"], i: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Label className="text-base font-semibold">Organization Type *</Label>
        <p className="text-sm text-muted-foreground">This shapes your entire compliance journey — enterprise, crypto-native, or both.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {ORG_TYPES.map((ot) => {
            const Icon = ot.icon;
            const selected = data.orgType === ot.value;
            return (
              <button
                key={ot.value}
                type="button"
                onClick={() => update("orgType", ot.value)}
                data-testid={`button-org-type-${ot.value}`}
                className={`text-left p-4 rounded-lg border-2 transition-all space-y-2 ${
                  selected
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border bg-muted/20 hover:border-primary/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`h-5 w-5 ${selected ? "text-primary" : "text-muted-foreground"}`} />
                  <span className="font-semibold text-sm">{ot.label}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{ot.description}</p>
                {selected && (
                  <p className="text-xs font-medium text-primary border-t border-primary/20 pt-2 mt-2">{ot.hint}</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="companyName">Company Name *</Label>
          <Input
            id="companyName"
            value={data.companyName}
            onChange={(e) => update("companyName", e.target.value)}
            placeholder="Enter company name"
            data-testid="input-company-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="headquarters">Headquarters Location</Label>
          <Input
            id="headquarters"
            value={data.headquarters}
            onChange={(e) => update("headquarters", e.target.value)}
            placeholder="City, Country"
            data-testid="input-headquarters"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Industry *</Label>
          <Select value={data.industry} onValueChange={(v) => update("industry", v)}>
            <SelectTrigger data-testid="select-industry">
              <SelectValue placeholder="Select industry" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((ind) => (
                <SelectItem key={ind} value={ind}>{ind}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Company Size *</Label>
          <Select value={data.companySize} onValueChange={(v) => update("companySize", v)}>
            <SelectTrigger data-testid="select-company-size">
              <SelectValue placeholder="Select company size" />
            </SelectTrigger>
            <SelectContent>
              {COMPANY_SIZES.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {(data.orgType === "digital_asset" || data.orgType === "hybrid") && (
        <div className="flex items-center gap-3 p-4 rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <Checkbox
            id="blockchain"
            checked={data.handlesBlockchain}
            onCheckedChange={(checked) => update("handlesBlockchain", !!checked)}
            data-testid="checkbox-blockchain"
          />
          <Label htmlFor="blockchain" className="cursor-pointer text-sm">
            We operate blockchain nodes, smart contracts, or on-chain transactions
          </Label>
        </div>
      )}

      <div className="space-y-3">
        <Label>Known Frameworks (optional — we'll refine these in the next step)</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {FRAMEWORKS.filter((fw) =>
            data.orgType === "digital_asset"
              ? fw.category === "regulatory" || fw.category === "financial"
              : data.orgType === "traditional_enterprise"
              ? fw.category === "security" || fw.category === "privacy"
              : true
          ).map((fw) => (
            <div key={fw.id} className="flex items-start gap-3 p-3 rounded-md bg-muted/30">
              <Checkbox
                id={`fw-${fw.id}`}
                checked={data.frameworks.includes(fw.id)}
                onCheckedChange={() => toggle("frameworks", fw.id)}
                data-testid={`checkbox-framework-${fw.id}`}
              />
              <Label htmlFor={`fw-${fw.id}`} className="cursor-pointer">
                <div className="font-medium text-sm">{fw.label}</div>
                <div className="text-xs text-muted-foreground">{fw.description}</div>
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegulatoryScopeStep({ data, orgData, update, toggle }: {
 data: StepData["regulatory_scope"];
 orgData: StepData["org_profile"];
 update: (f: keyof StepData["regulatory_scope"], v: any) => void;
 toggle: (f: keyof StepData["regulatory_scope"], i: string) => void;
}) {
 const applicableFrameworkIds = new Set<string>();
 data.jurisdictions.forEach((jId) => {
 const j = JURISDICTIONS.find((x) => x.id === jId);
 if (j) j.frameworks.forEach((f) => applicableFrameworkIds.add(f));
 });
 orgData.frameworks.forEach((f) => applicableFrameworkIds.add(f));

 return (
 <div className="space-y-5"> <div className="space-y-3"> <Label>Applicable Jurisdictions *</Label> <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2"> {JURISDICTIONS.map((j) => (
 <div key={j.id} className="flex items-center gap-3 p-3 rounded-md bg-muted/30"> <Checkbox
 id={`j-${j.id}`}
 checked={data.jurisdictions.includes(j.id)}
 onCheckedChange={() => toggle("jurisdictions", j.id)}
 data-testid={`checkbox-jurisdiction-${j.id}`}
 /> <Label htmlFor={`j-${j.id}`} className="cursor-pointer text-sm">{j.label}</Label> </div> ))}
 </div> </div> {applicableFrameworkIds.size > 0 && (
 <div className="p-4 rounded-md bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"> <p className="text-sm font-medium mb-2 text-blue-800 dark:text-blue-300">Applicable regulations based on your selections:</p> <div className="flex gap-2 flex-wrap"> {Array.from(applicableFrameworkIds).map((fId) => {
 const fw = FRAMEWORKS.find((x) => x.id === fId);
 return fw ? <Badge key={fId} variant="secondary">{fw.label}</Badge> : null;
 })}
 </div> </div> )}

 <div className="space-y-3"> <Label>Select Frameworks to Include *</Label> <p className="text-sm text-muted-foreground">Choose the frameworks you want to be assessed on. Select any framework to see the documents you'll need.</p> <div className="grid grid-cols-1 md:grid-cols-2 gap-2"> {FRAMEWORKS.map((fw) => {
 const isApplicable = applicableFrameworkIds.has(fw.id);
 return (
 <div key={fw.id} className={`flex items-start gap-3 p-3 rounded-md ${isApplicable ? "bg-blue-50/50 dark:bg-blue-900/10" : "bg-muted/30"}`}> <Checkbox
 id={`sf-${fw.id}`}
 checked={data.selectedFrameworks.includes(fw.id)}
 onCheckedChange={() => toggle("selectedFrameworks", fw.id)}
 data-testid={`checkbox-scope-framework-${fw.id}`}
 /> <Label htmlFor={`sf-${fw.id}`} className="cursor-pointer"> <div className="font-medium text-sm flex items-center gap-2 flex-wrap"> {fw.label}
 {isApplicable && <Badge variant="secondary" className="text-xs">Recommended</Badge>}
 </div> <div className="text-xs text-muted-foreground">{fw.description}</div> </Label> </div> );
 })}
 </div> </div>

 {data.selectedFrameworks.length > 0 && (
 <div className="space-y-3"> <div className="flex items-center gap-2"> <FileText className="h-4 w-4 text-primary" /> <Label className="text-base font-semibold">Required Assessment Documents</Label> </div> <p className="text-sm text-muted-foreground">Based on your selected frameworks, here are the documents you'll need to prepare or provide. Halogate can generate many of these automatically — visit the <Link href="/policy-workspace" className="text-primary underline underline-offset-2" data-testid="link-template-library">Template Library</Link> after onboarding.</p> <Accordion type="multiple" className="w-full"> {data.selectedFrameworks.map((fwId) => {
 const fw = FRAMEWORKS.find((x) => x.id === fwId);
 const docs = FRAMEWORK_REQUIRED_DOCUMENTS[fwId];
 if (!fw || !docs) return null;
 return (
 <AccordionItem key={fwId} value={fwId} data-testid={`accordion-docs-${fwId}`}> <AccordionTrigger className="text-sm"> <div className="flex items-center gap-2"> <Badge variant="outline" className="text-xs">{docs.length} docs</Badge> {fw.label} — Required Documents
 </div> </AccordionTrigger> <AccordionContent> <div className="space-y-2 pl-1"> {docs.map((doc, idx) => (
 <div key={idx} className="flex items-start gap-3 p-2 rounded bg-muted/30"> <FileText className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" /> <div> <p className="text-sm font-medium">{doc.name}</p> <p className="text-xs text-muted-foreground">{doc.description}</p> </div> </div> ))}
 </div> </AccordionContent> </AccordionItem> );
 })}
 </Accordion> </div> )}

 <div className="p-4 rounded-md border bg-muted/20 space-y-3"> <div className="flex items-center gap-2"> <HelpCircle className="h-4 w-4 text-primary" /> <span className="text-sm font-semibold">Need help along the way?</span> </div> <p className="text-sm text-muted-foreground">These tools are available to you at any time during and after onboarding.</p> <div className="grid grid-cols-1 sm:grid-cols-3 gap-3"> <Link href="/support" className="p-3 rounded-md border bg-background space-y-1.5 hover:border-primary/50 transition-colors block" data-testid="link-help-center"> <div className="flex items-center gap-2"> <BookOpen className="h-4 w-4 text-blue-600" /> <span className="text-sm font-medium">Help Center</span> </div> <p className="text-xs text-muted-foreground">Knowledge base, guides, and support tickets</p> </Link> <Link href="/policy-workspace" className="p-3 rounded-md border bg-background space-y-1.5 hover:border-primary/50 transition-colors block" data-testid="link-policy-workspace"> <div className="flex items-center gap-2"> <FileText className="h-4 w-4 text-emerald-600" /> <span className="text-sm font-medium">Template Library</span> </div> <p className="text-xs text-muted-foreground">AI-powered document generation for your frameworks</p> </Link> <Link href="/ai-assistant" className="p-3 rounded-md border bg-background space-y-1.5 hover:border-primary/50 transition-colors block" data-testid="link-ai-copilot"> <div className="flex items-center gap-2"> <Bot className="h-4 w-4 text-purple-600" /> <span className="text-sm font-medium">Halo</span> </div> <p className="text-xs text-muted-foreground">Ask questions about compliance in plain language</p> </Link> </div> <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1"> <Zap className="h-3 w-3" /> <span>Tip: Press {typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl+K'} anytime to search all features instantly</span> </div> </div>

 </div> );
}

function ComplianceProgramStep({ data, update, toggle }: {
 data: StepData["compliance_program"];
 update: (f: keyof StepData["compliance_program"], v: any) => void;
 toggle: (f: keyof StepData["compliance_program"], i: string) => void;
}) {
 return (
 <div className="space-y-5"> <div className="space-y-3"> <Label>Compliance Maturity Level *</Label> <RadioGroup value={data.maturityLevel} onValueChange={(v) => update("maturityLevel", v)}> <div className="grid grid-cols-1 md:grid-cols-2 gap-2"> {MATURITY_LEVELS.map((level) => (
 <div key={level.value} className={`flex items-start gap-3 p-4 rounded-md border transition-colors ${data.maturityLevel === level.value ? "border-primary bg-primary/5" : "border-transparent bg-muted/30"}`}> <RadioGroupItem value={level.value} id={`ml-${level.value}`} data-testid={`radio-maturity-${level.value}`} /> <Label htmlFor={`ml-${level.value}`} className="cursor-pointer"> <div className="font-medium text-sm">{level.label}</div> <div className="text-xs text-muted-foreground">{level.description}</div> </Label> </div> ))}
 </div> </RadioGroup> </div> <div className="space-y-3"> <Label>Priority Areas *</Label> <p className="text-sm text-muted-foreground">Choose the areas most important to your organization's compliance goals.</p> <div className="grid grid-cols-1 sm:grid-cols-2 gap-2"> {PRIORITY_AREAS.map((area) => (
 <div key={area.value} className="flex items-start gap-3 p-3 rounded-md bg-muted/30"> <Checkbox
 id={`pa-${area.value}`}
 checked={data.priorityAreas.includes(area.value)}
 onCheckedChange={() => toggle("priorityAreas", area.value)}
 data-testid={`checkbox-priority-${area.value.toLowerCase().replace(/\s+/g, "-")}`}
 className="mt-0.5"
 /> <Label htmlFor={`pa-${area.value}`} className="cursor-pointer"> <span className="text-sm font-medium block">{area.value}</span> <span className="text-xs text-muted-foreground block">{area.help}</span> </Label> </div> ))}
 </div> </div> <div className="space-y-3"> <Label>Estimated Timeline *</Label> <RadioGroup value={data.timeline} onValueChange={(v) => update("timeline", v)}> <div className="flex gap-3 flex-wrap"> {[
 { value: "3_months", label: "3 Months" },
 { value: "6_months", label: "6 Months" },
 { value: "12_months", label: "12 Months" },
 ].map((t) => (
 <div key={t.value} className={`flex items-center gap-2 px-4 py-3 rounded-md border transition-colors ${data.timeline === t.value ? "border-primary bg-primary/5" : "border-transparent bg-muted/30"}`}> <RadioGroupItem value={t.value} id={`tl-${t.value}`} data-testid={`radio-timeline-${t.value}`} /> <Label htmlFor={`tl-${t.value}`} className="cursor-pointer text-sm font-medium">{t.label}</Label> </div> ))}
 </div> </RadioGroup> </div> </div> );
}

function RiskAssessmentStep({ data, update }: {
 data: StepData["initial_assessment"];
 update: (f: keyof StepData["initial_assessment"], v: any) => void;
}) {
 const setAnswer = (qId: string, value: boolean) => {
 update("answers", { ...data.answers, [qId]: value });
 };

 const answeredCount = Object.values(data.answers).filter((v) => v !== null && v !== undefined).length;
 const allAnswered = answeredCount === RISK_QUESTIONS.length;
 const risk = getRiskScore(data.answers);

 return (
 <div className="space-y-5"> <p className="text-sm text-muted-foreground">Answer these questions to help us assess</p> <div className="space-y-3"> {RISK_QUESTIONS.map((q, idx) => {
 const answer = data.answers[q.id];
 return (
 <div key={q.id} className="p-4 rounded-md bg-muted/30 space-y-3"> <p className="text-sm font-medium">{idx + 1}. {q.question}</p> <div className="flex gap-3"> <Button
 variant={answer === true ? "default" : "outline"}
 size="sm"
 onClick={() => setAnswer(q.id, true)}
 data-testid={`button-risk-${q.id}-yes`}
 > Yes
 </Button> <Button
 variant={answer === false ? "default" : "outline"}
 size="sm"
 onClick={() => setAnswer(q.id, false)}
 data-testid={`button-risk-${q.id}-no`}
 > No
 </Button> </div> </div> );
 })}
 </div> {allAnswered && (
 <div className="p-5 rounded-md bg-muted/50 space-y-3" data-testid="risk-score-summary"> <h3 className="font-semibold text-sm">Risk Assessment Summary</h3> <div className="flex items-center gap-4 flex-wrap"> <div> <div className="text-3xl font-bold">{risk.score}</div> <div className="text-xs text-muted-foreground">Risk Score</div> </div> <Badge variant="secondary" className={getRiskTextColor(risk.riskLevel)} data-testid="badge-risk-level"> {risk.level}
 </Badge> </div> <Progress value={risk.score} data-testid="progress-risk-score" /> </div> )}
 </div> );
}

function EvidenceSetupStep({ data, update, toggle }: {
 data: StepData["evidence_setup"];
 update: (f: keyof StepData["evidence_setup"], v: any) => void;
 toggle: (f: keyof StepData["evidence_setup"], i: string) => void;
}) {
 return (
 <div className="space-y-5"> <div className="space-y-3"> <Label>Evidence Collection Method *</Label> <RadioGroup value={data.collectionMethod} onValueChange={(v) => update("collectionMethod", v)}> <div className="grid grid-cols-1 md:grid-cols-3 gap-2"> {EVIDENCE_METHODS.map((m) => (
 <div key={m.value} className={`p-4 rounded-md border text-center transition-colors ${data.collectionMethod === m.value ? "border-primary bg-primary/5" : "border-transparent bg-muted/30"}`}> <RadioGroupItem value={m.value} id={`em-${m.value}`} className="sr-only" data-testid={`radio-evidence-${m.value}`} /> <Label htmlFor={`em-${m.value}`} className="cursor-pointer block"> <div className="font-medium text-sm">{m.label}</div> <div className="text-xs text-muted-foreground mt-1">{m.description}</div> </Label> </div> ))}
 </div> </RadioGroup> </div> {(data.collectionMethod === "integration" || data.collectionMethod === "hybrid") && (
 <div className="space-y-3"> <Label>Available Integrations</Label> <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2"> {AVAILABLE_INTEGRATIONS.map((intg) => (
 <div key={intg} className="flex items-center gap-2 p-2 rounded-md bg-muted/30"> <Checkbox
 id={`intg-${intg}`}
 checked={data.integrations.includes(intg)}
 onCheckedChange={() => toggle("integrations", intg)}
 data-testid={`checkbox-integration-${intg.toLowerCase().replace(/\s+/g, "-")}`}
 /> <Label htmlFor={`intg-${intg}`} className="cursor-pointer text-xs">{intg}</Label> </div> ))}
 </div> </div> )}

 <div className="space-y-3"> <Label>Evidence Types to Track *</Label> <div className="grid grid-cols-1 sm:grid-cols-2 gap-2"> {EVIDENCE_TYPES.map((et) => (
 <div key={et} className="flex items-center gap-3 p-3 rounded-md bg-muted/30"> <Checkbox
 id={`et-${et}`}
 checked={data.evidenceTypes.includes(et)}
 onCheckedChange={() => toggle("evidenceTypes", et)}
 data-testid={`checkbox-evidence-${et.toLowerCase().replace(/\s+/g, "-")}`}
 /> <Label htmlFor={`et-${et}`} className="cursor-pointer text-sm">{et}</Label> </div> ))}
 </div> </div> </div> );
}

const MATURITY_RANK: Record<string, number> = {
  starting_fresh: 0, basic: 1, intermediate: 2, advanced: 3, optimized: 4,
};

function TargetStateStep({ data, currentMaturity, orgType, selectedFrameworks, update, toggle }: {
  data: StepData["target_state"];
  currentMaturity: string;
  orgType: string;
  selectedFrameworks: string[];
  update: (f: keyof StepData["target_state"], v: any) => void;
  toggle: (f: keyof StepData["target_state"], i: string) => void;
}) {
  const currentRank = MATURITY_RANK[currentMaturity] ?? 0;
  const targetRank = MATURITY_RANK[data.targetMaturityLevel] ?? -1;
  const gapLevels = targetRank > currentRank ? targetRank - currentRank : 0;

  const recommendedCerts = CERTIFICATION_GOALS.filter((c) => {
    if (orgType === "traditional_enterprise") return c.category === "enterprise" || c.category === "privacy";
    if (orgType === "digital_asset") return c.category === "crypto" || c.category === "privacy";
    return true;
  });
  const otherCerts = CERTIFICATION_GOALS.filter((c) => !recommendedCerts.includes(c));

  const timelineOptions = [
    { value: "6_months", label: "6 Months", note: "Aggressive — best for SOC 2 Type I or single framework" },
    { value: "12_months", label: "12 Months", note: "Standard — achievable for most certification programs" },
    { value: "18_months", label: "18 Months", note: "Deliberate — appropriate for ISO 27001 or multi-framework" },
    { value: "24_months", label: "24+ Months", note: "Long-horizon — multi-certification or CASP authorization track" },
  ];

  return (
    <div className="space-y-7">
      <div className="space-y-3">
        <Label className="text-base font-semibold">Target Maturity Level *</Label>
        <p className="text-sm text-muted-foreground">
          {currentMaturity
            ? `Your current baseline is "${MATURITY_LEVELS.find((m) => m.value === currentMaturity)?.label || currentMaturity}". Where do you want to be?`
            : "Define where you want your compliance program to be."}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {TARGET_MATURITY_LEVELS.map((level, idx) => {
            const selected = data.targetMaturityLevel === level.value;
            const isCurrent = level.value === currentMaturity;
            const rank = MATURITY_RANK[level.value] ?? idx;
            const isBelowCurrent = rank <= currentRank && currentMaturity;
            return (
              <button
                key={level.value}
                type="button"
                onClick={() => !isBelowCurrent && update("targetMaturityLevel", level.value)}
                data-testid={`button-target-maturity-${level.value}`}
                className={`text-left p-4 rounded-lg border-2 transition-all space-y-1 ${
                  selected
                    ? "border-primary bg-primary/5"
                    : isBelowCurrent
                    ? "border-border bg-muted/10 opacity-40 cursor-not-allowed"
                    : "border-border bg-muted/20 hover:border-primary/50 cursor-pointer"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{level.label}</span>
                  <div className="flex gap-1">
                    {isCurrent && <Badge variant="secondary" className="text-xs">Current</Badge>}
                    {selected && <Badge className="text-xs">Target</Badge>}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{level.description}</p>
              </button>
            );
          })}
        </div>
        {data.targetMaturityLevel && currentMaturity && gapLevels > 0 && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <p className="text-sm text-blue-800 dark:text-blue-300">
              <span className="font-medium">Gap: {gapLevels} maturity level{gapLevels > 1 ? "s" : ""}.</span>{" "}
              We'll build a phased roadmap from your current baseline to this target.
            </p>
          </div>
        )}
        {data.targetMaturityLevel && currentMaturity && gapLevels === 0 && (
          <div className="flex items-center gap-2 p-3 rounded-md bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
            <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <p className="text-sm text-emerald-800 dark:text-emerald-300">
              <span className="font-medium">Maintaining and optimizing</span> — your target is to sustain your current level. We'll focus on evidence automation and continuous improvement.
            </p>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Certification Goals *</Label>
        <p className="text-sm text-muted-foreground">
          Choose which certifications or regulatory authorizations you are working toward.
          {orgType === "traditional_enterprise" && " Enterprise certifications are shown first based on your organization type."}
          {orgType === "digital_asset" && " Regulatory authorizations are shown first based on your organization type."}
        </p>

        {recommendedCerts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
              <Award className="h-3 w-3" /> Recommended for your org type
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {recommendedCerts.map((cert) => (
                <div
                  key={cert.id}
                  className={`flex items-start gap-3 p-3 rounded-md border transition-colors ${
                    data.certificationGoals.includes(cert.id)
                      ? "border-primary/40 bg-primary/5"
                      : "border-transparent bg-muted/30"
                  }`}
                >
                  <Checkbox
                    id={`cert-${cert.id}`}
                    checked={data.certificationGoals.includes(cert.id)}
                    onCheckedChange={() => toggle("certificationGoals", cert.id)}
                    data-testid={`checkbox-cert-${cert.id}`}
                  />
                  <Label htmlFor={`cert-${cert.id}`} className="cursor-pointer">
                    <div className="font-medium text-sm">{cert.label}</div>
                    <div className="text-xs text-muted-foreground">{cert.description}</div>
                  </Label>
                </div>
              ))}
            </div>
          </div>
        )}

        {otherCerts.length > 0 && (
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="other-certs">
              <AccordionTrigger className="text-sm text-muted-foreground">
                Show additional certifications & authorizations
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                  {otherCerts.map((cert) => (
                    <div
                      key={cert.id}
                      className={`flex items-start gap-3 p-3 rounded-md border transition-colors ${
                        data.certificationGoals.includes(cert.id)
                          ? "border-primary/40 bg-primary/5"
                          : "border-transparent bg-muted/30"
                      }`}
                    >
                      <Checkbox
                        id={`cert-other-${cert.id}`}
                        checked={data.certificationGoals.includes(cert.id)}
                        onCheckedChange={() => toggle("certificationGoals", cert.id)}
                        data-testid={`checkbox-cert-other-${cert.id}`}
                      />
                      <Label htmlFor={`cert-other-${cert.id}`} className="cursor-pointer">
                        <div className="font-medium text-sm">{cert.label}</div>
                        <div className="text-xs text-muted-foreground">{cert.description}</div>
                      </Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Primary Business Driver *</Label>
        <p className="text-sm text-muted-foreground">What's driving this compliance program right now? This helps us prioritize the roadmap.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {BUSINESS_DRIVERS.map((driver) => (
            <button
              key={driver.value}
              type="button"
              onClick={() => update("businessDriver", driver.value)}
              data-testid={`button-driver-${driver.value}`}
              className={`text-left p-4 rounded-lg border-2 transition-all space-y-1 ${
                data.businessDriver === driver.value
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/20 hover:border-primary/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">{driver.label}</span>
                {data.businessDriver === driver.value && <Check className="h-4 w-4 text-primary shrink-0" />}
              </div>
              <p className="text-xs text-muted-foreground">{driver.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-base font-semibold">Target Timeline *</Label>
        <p className="text-sm text-muted-foreground">When do you need to achieve your certification goals?</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {timelineOptions.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => update("targetTimeline", t.value)}
              data-testid={`button-target-timeline-${t.value}`}
              className={`text-left p-4 rounded-lg border-2 transition-all space-y-1 ${
                data.targetTimeline === t.value
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/20 hover:border-primary/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">{t.label}</span>
                {data.targetTimeline === t.value && <Check className="h-4 w-4 text-primary shrink-0" />}
              </div>
              <p className="text-xs text-muted-foreground">{t.note}</p>
            </button>
          ))}
        </div>
      </div>

      {data.targetMaturityLevel && data.certificationGoals.length > 0 && data.businessDriver && data.targetTimeline && (
        <div className="p-5 rounded-xl border-2 border-primary/20 bg-primary/5 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-sm text-primary">Your Compliance Roadmap Preview</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-xs font-bold text-muted-foreground">1</span>
              </div>
              <div>
                <p className="text-sm font-semibold">Baseline & Gap Analysis</p>
                <p className="text-xs text-muted-foreground">Halogate maps your current state against selected frameworks and generates your gap register.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-xs font-bold text-muted-foreground">2</span>
              </div>
              <div>
                <p className="text-sm font-semibold">Policy & Control Generation</p>
                <p className="text-xs text-muted-foreground">
                  Auto-generate policies and controls for{" "}
                  {data.certificationGoals
                    .slice(0, 3)
                    .map((id) => CERTIFICATION_GOALS.find((c) => c.id === id)?.label)
                    .filter(Boolean)
                    .join(", ")}
                  {data.certificationGoals.length > 3 ? ` +${data.certificationGoals.length - 3} more` : ""}.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-xs font-bold text-muted-foreground">3</span>
              </div>
              <div>
                <p className="text-sm font-semibold">Evidence & Audit Readiness</p>
                <p className="text-xs text-muted-foreground">
                  Continuous evidence collection tied to your certification timeline of{" "}
                  {timelineOptions.find((t) => t.value === data.targetTimeline)?.label}.
                </p>
              </div>
            </div>
          </div>
          <div className="pt-2 border-t border-primary/20 flex items-center gap-2">
            <ChevronRight className="h-4 w-4 text-primary" />
            <p className="text-xs text-primary font-medium">
              Your full roadmap will be available on your dashboard after onboarding completes.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function TeamSetupStep({ data, update }: {
 data: StepData["team_setup"];
 update: (f: keyof StepData["team_setup"], v: any) => void;
}) {
 const addMember = () => {
 update("members", [...data.members, { name: "", email: "", role: "compliance_manager" }]);
 };

 const removeMember = (idx: number) => {
 update("members", data.members.filter((_, i) => i !== idx));
 };

 const updateMember = (idx: number, field: string, value: string) => {
 const updated = data.members.map((m, i) => (i === idx ? { ...m, [field]: value } : m));
 update("members", updated);
 };

 const toggleNotification = (key: keyof StepData["team_setup"]["notifications"]) => {
 update("notifications", { ...data.notifications, [key]: !data.notifications[key] });
 };

 return (
 <div className="space-y-5"> <div className="space-y-3"> <div className="flex items-center justify-between gap-3 flex-wrap"> <Label>Team Members</Label> <Button variant="outline" size="sm" onClick={addMember} data-testid="button-add-member"> <Plus className="w-4 h-4 mr-1" /> Add Member
 </Button> </div> {data.members.length === 0 && (
 <div className="p-6 text-center text-muted-foreground bg-muted/30 rounded-md"> <Mail className="w-8 h-8 mx-auto mb-2 opacity-50" /> <p className="text-sm">No team members added yet. Click "Add Member" to invite your team.</p> </div> )}

 {data.members.map((member, idx) => (
 <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto] gap-2 p-3 rounded-md bg-muted/30 items-end"> <div className="space-y-1"> <Label className="text-xs">Name</Label> <Input
 value={member.name}
 onChange={(e) => updateMember(idx, "name", e.target.value)}
 placeholder="Full name"
 data-testid={`input-member-name-${idx}`}
 /> </div> <div className="space-y-1"> <Label className="text-xs">Email</Label> <Input
 type="email"
 value={member.email}
 onChange={(e) => updateMember(idx, "email", e.target.value)}
 placeholder="email@company.com"
 data-testid={`input-member-email-${idx}`}
 /> </div> <div className="space-y-1"> <Label className="text-xs">Role</Label> <Select value={member.role} onValueChange={(v) => updateMember(idx, "role", v)}> <SelectTrigger data-testid={`select-member-role-${idx}`}> <SelectValue /> </SelectTrigger> <SelectContent> {TEAM_ROLES.map((r) => (
 <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem> ))}
 </SelectContent> </Select> </div> <Button variant="outline" size="icon" aria-label="Delete" onClick={() => removeMember(idx)} data-testid={`button-remove-member-${idx}`}> <Trash2 className="w-4 h-4" /> </Button> </div> ))}
 </div> <div className="space-y-3"> <Label>Notification Preferences</Label> <div className="flex gap-4 flex-wrap"> {([
 { key: "email" as const, label: "Email Notifications" },
 { key: "slack" as const, label: "Slack Notifications" },
 { key: "inApp" as const, label: "In-App Notifications" },
 ]).map((n) => (
 <div key={n.key} className="flex items-center gap-2 p-3 rounded-md bg-muted/30"> <Checkbox
 id={`notif-${n.key}`}
 checked={data.notifications[n.key]}
 onCheckedChange={() => toggleNotification(n.key)}
 data-testid={`checkbox-notification-${n.key}`}
 /> <Label htmlFor={`notif-${n.key}`} className="cursor-pointer text-sm">{n.label}</Label> </div> ))}
 </div> </div> </div> );
}
