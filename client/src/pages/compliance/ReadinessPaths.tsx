import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import {
  Shield,
  CheckCircle,
  Clock,
  Target,
  ChevronRight,
  Play,
  Search,
  Building2,
  Coins,
  Palette,
  Users,
  Vault,
  CircleDollarSign,
  FileCheck,
  ClipboardList,
  Wrench,
  TestTube,
  FileSearch,
  Settings,
  AlertCircle,
  TrendingUp,
  Globe,
  Scale,
  Landmark,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  Car,
  Heart,
  Zap,
  Baby,
  Bot,
  Award,
} from "lucide-react";

type BusinessType = "Exchange" | "DeFi" | "NFT" | "DAO" | "Custodian" | "Stablecoin";
type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced" | "Expert";
type PhaseStatus = "not_started" | "in_progress" | "completed";

interface Step {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
  featureLink?: string;
  featureName?: string;
}

interface Milestone {
  id: string;
  phase: "assessment" | "planning" | "implementation" | "testing" | "audit" | "maintenance";
  title: string;
  description: string;
  steps: Step[];
  status: PhaseStatus;
}

interface CompliancePath {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: typeof Shield;
  color: string;
  bgColor: string;
  estimatedWeeks: number;
  difficulty: DifficultyLevel;
  businessTypes: BusinessType[];
  milestones: Milestone[];
  completedMilestones: number;
}

const businessTypeConfig: Record<BusinessType, { icon: typeof Building2; color: string }> = {
  Exchange: { icon: Building2, color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  DeFi: { icon: Coins, color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
  NFT: { icon: Palette, color: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400" },
  DAO: { icon: Users, color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  Custodian: { icon: Vault, color: "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400" },
  Stablecoin: { icon: CircleDollarSign, color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
};

const difficultyConfig: Record<DifficultyLevel, { color: string; description: string }> = {
  Beginner: { color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", description: "Suitable for organizations new to compliance" },
  Intermediate: { color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400", description: "Requires some existing compliance infrastructure" },
  Advanced: { color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400", description: "Complex requirements, dedicated team needed" },
  Expert: { color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", description: "Enterprise-grade, multi-jurisdiction compliance" },
};

const phaseConfig: Record<string, { icon: typeof FileCheck; label: string; color: string }> = {
  assessment: { icon: FileSearch, label: "Assessment", color: "text-blue-500" },
  planning: { icon: ClipboardList, label: "Planning", color: "text-purple-500" },
  implementation: { icon: Wrench, label: "Implementation", color: "text-orange-500" },
  testing: { icon: TestTube, label: "Testing", color: "text-yellow-500" },
  audit: { icon: FileCheck, label: "Audit", color: "text-green-500" },
  maintenance: { icon: Settings, label: "Maintenance", color: "text-slate-500" },
};

const compliancePaths: CompliancePath[] = [
  {
    id: "soc2-type2",
    name: "SOC 2 Type II Certification",
    shortName: "SOC 2",
    description: "Comprehensive security controls audit for service organizations. Demonstrates ongoing operational effectiveness of security practices over 6-12 months.",
    icon: Shield,
    color: "text-blue-600",
    bgColor: "bg-blue-500/10",
    estimatedWeeks: 24,
    difficulty: "Advanced",
    businessTypes: ["Exchange", "Custodian", "DeFi"],
    completedMilestones: 0,
    milestones: [
      {
        id: "soc2-assessment",
        phase: "assessment",
        title: "Readiness Assessment",
        description: "Evaluate current security posture and identify gaps against SOC 2 Trust Service Criteria",
        status: "not_started",
        steps: [
          { id: "soc2-a1", title: "Define audit scope and trust criteria", description: "Select applicable TSC categories: Security, Availability, Processing Integrity, Confidentiality, Privacy", estimatedHours: 8, featureLink: "/audit-preparation", featureName: "Audit Preparation" },
          { id: "soc2-a2", title: "Map existing controls to TSC", description: "Document current controls and identify coverage gaps", estimatedHours: 16, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "soc2-a3", title: "Blockchain-specific risk assessment", description: "Evaluate smart contract security, key management, and on-chain data handling", estimatedHours: 12, featureLink: "/smart-contract-audit", featureName: "Smart Contract Audit" },
          { id: "soc2-a4", title: "Vendor risk evaluation", description: "Assess third-party blockchain services and custody providers", estimatedHours: 10, featureLink: "/vendor-management", featureName: "Vendor Management" },
        ],
      },
      {
        id: "soc2-planning",
        phase: "planning",
        title: "Control Design & Planning",
        description: "Design comprehensive control framework aligned with Trust Service Criteria",
        status: "not_started",
        steps: [
          { id: "soc2-p1", title: "Develop control narratives", description: "Document control descriptions and implementation approaches", estimatedHours: 20, featureLink: "/policies", featureName: "Policy Management" },
          { id: "soc2-p2", title: "Create evidence collection plan", description: "Define evidence requirements and collection schedules", estimatedHours: 12, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "soc2-p3", title: "Establish monitoring procedures", description: "Design continuous monitoring for control effectiveness", estimatedHours: 16, featureLink: "/audit-log", featureName: "Audit Log" },
        ],
      },
      {
        id: "soc2-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Deploy and operationalize security controls across the organization",
        status: "not_started",
        steps: [
          { id: "soc2-i1", title: "Implement access controls", description: "Deploy role-based access, MFA, and privileged access management", estimatedHours: 24, featureLink: "/access-control", featureName: "Access Control" },
          { id: "soc2-i2", title: "Deploy monitoring systems", description: "Implement SIEM, logging, and alerting infrastructure", estimatedHours: 20, featureLink: "/runtime-monitoring", featureName: "Runtime Monitoring" },
          { id: "soc2-i3", title: "Establish incident response", description: "Create and test incident response procedures", estimatedHours: 16, featureLink: "/incident-response", featureName: "Incident Response" },
          { id: "soc2-i4", title: "Configure blockchain monitoring", description: "Set up on-chain transaction monitoring and wallet security", estimatedHours: 12, featureLink: "/blockchain-analytics", featureName: "Blockchain Analytics" },
        ],
      },
      {
        id: "soc2-testing",
        phase: "testing",
        title: "Control Testing",
        description: "Validate control effectiveness through testing and internal audit",
        status: "not_started",
        steps: [
          { id: "soc2-t1", title: "Perform control walkthroughs", description: "Execute test procedures for each control", estimatedHours: 24, featureLink: "/audit-findings", featureName: "Audit Findings" },
          { id: "soc2-t2", title: "Conduct penetration testing", description: "External security testing including smart contract audits", estimatedHours: 16 },
          { id: "soc2-t3", title: "Remediate findings", description: "Address control gaps identified during testing", estimatedHours: 20, featureLink: "/incidents", featureName: "Incidents" },
        ],
      },
      {
        id: "soc2-audit",
        phase: "audit",
        title: "External Audit",
        description: "Engage CPA firm for Type II audit over observation period",
        status: "not_started",
        steps: [
          { id: "soc2-au1", title: "Select and engage auditor", description: "Choose CPA firm with blockchain/crypto experience", estimatedHours: 8, featureLink: "/auditor-workspace", featureName: "Auditor Workspace" },
          { id: "soc2-au2", title: "Complete observation period", description: "Maintain control effectiveness for 6-12 months", estimatedHours: 40 },
          { id: "soc2-au3", title: "Facilitate audit fieldwork", description: "Provide evidence and respond to auditor inquiries", estimatedHours: 40, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "soc2-au4", title: "Review and finalize report", description: "Address exceptions and finalize SOC 2 report", estimatedHours: 12 },
        ],
      },
    ],
  },
  {
    id: "iso27001",
    name: "ISO 27001 Certification",
    shortName: "ISO 27001",
    description: "International standard for information security management systems (ISMS). Provides systematic approach to managing sensitive information.",
    icon: Globe,
    color: "text-green-600",
    bgColor: "bg-green-500/10",
    estimatedWeeks: 20,
    difficulty: "Advanced",
    businessTypes: ["Exchange", "Custodian", "DeFi", "Stablecoin"],
    completedMilestones: 0,
    milestones: [
      {
        id: "iso-assessment",
        phase: "assessment",
        title: "Context & Gap Analysis",
        description: "Understand organizational context and assess current security maturity",
        status: "not_started",
        steps: [
          { id: "iso-a1", title: "Define ISMS scope", description: "Identify boundaries, assets, and interested parties", estimatedHours: 12, featureLink: "/data-inventory", featureName: "Data Inventory" },
          { id: "iso-a2", title: "Conduct risk assessment", description: "Identify and evaluate information security risks", estimatedHours: 20, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "iso-a3", title: "Gap analysis against Annex A", description: "Map current controls to 93 Annex A requirements", estimatedHours: 16, featureLink: "/maturity-assessment", featureName: "Maturity Assessment" },
        ],
      },
      {
        id: "iso-planning",
        phase: "planning",
        title: "ISMS Design",
        description: "Design information security management system and treatment plans",
        status: "not_started",
        steps: [
          { id: "iso-p1", title: "Develop ISMS policies", description: "Create information security policy framework", estimatedHours: 24, featureLink: "/policies", featureName: "Policy Management" },
          { id: "iso-p2", title: "Create Statement of Applicability", description: "Document applicable controls and justifications", estimatedHours: 12 },
          { id: "iso-p3", title: "Develop risk treatment plan", description: "Define treatment actions for identified risks", estimatedHours: 16, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "iso-p4", title: "Establish objectives and metrics", description: "Define measurable security objectives", estimatedHours: 8, featureLink: "/compliance-calendar", featureName: "Compliance Calendar" },
        ],
      },
      {
        id: "iso-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Implement ISMS controls and operational procedures",
        status: "not_started",
        steps: [
          { id: "iso-i1", title: "Implement organizational controls", description: "Policies, roles, responsibilities, and governance", estimatedHours: 20, featureLink: "/access-control", featureName: "Access Control" },
          { id: "iso-i2", title: "Deploy technical controls", description: "Cryptography, network security, secure development", estimatedHours: 32, featureLink: "/kms-management", featureName: "KMS Management" },
          { id: "iso-i3", title: "Implement physical controls", description: "Physical access and environmental protection", estimatedHours: 12 },
          { id: "iso-i4", title: "Blockchain asset protection", description: "Cold storage, multi-sig, and key ceremony procedures", estimatedHours: 16, featureLink: "/crypto-shredding", featureName: "Crypto Shredding" },
        ],
      },
      {
        id: "iso-testing",
        phase: "testing",
        title: "Internal Audit & Management Review",
        description: "Validate ISMS effectiveness through internal audit",
        status: "not_started",
        steps: [
          { id: "iso-t1", title: "Conduct internal audit", description: "Audit ISMS against ISO 27001 requirements", estimatedHours: 24, featureLink: "/audit-center", featureName: "Audit Center" },
          { id: "iso-t2", title: "Management review meeting", description: "Review ISMS performance and improvement opportunities", estimatedHours: 8 },
          { id: "iso-t3", title: "Address nonconformities", description: "Implement corrective actions", estimatedHours: 16, featureLink: "/audit-findings", featureName: "Audit Findings" },
        ],
      },
      {
        id: "iso-audit",
        phase: "audit",
        title: "Certification Audit",
        description: "Stage 1 and Stage 2 certification audits by accredited body",
        status: "not_started",
        steps: [
          { id: "iso-au1", title: "Stage 1 documentation review", description: "Auditor reviews ISMS documentation", estimatedHours: 16 },
          { id: "iso-au2", title: "Stage 2 implementation audit", description: "On-site audit of ISMS implementation", estimatedHours: 32, featureLink: "/auditor-workspace", featureName: "Auditor Workspace" },
          { id: "iso-au3", title: "Address audit findings", description: "Resolve any nonconformities", estimatedHours: 12 },
        ],
      },
    ],
  },
  {
    id: "mica",
    name: "MiCA Compliance (EU)",
    shortName: "MiCA",
    description: "Markets in Crypto-Assets Regulation for EU operations. Comprehensive framework for crypto-asset service providers including licensing requirements.",
    icon: Landmark,
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    estimatedWeeks: 16,
    difficulty: "Expert",
    businessTypes: ["Exchange", "Custodian", "Stablecoin", "DeFi"],
    completedMilestones: 0,
    milestones: [
      {
        id: "mica-assessment",
        phase: "assessment",
        title: "MiCA Applicability Assessment",
        description: "Determine MiCA requirements based on service offerings and token classifications",
        status: "not_started",
        steps: [
          { id: "mica-a1", title: "Classify crypto-assets", description: "Determine if assets are ARTs, EMTs, or other crypto-assets", estimatedHours: 16, featureLink: "/mica-dora", featureName: "MiCA/DORA Compliance" },
          { id: "mica-a2", title: "Identify CASP activities", description: "Map services to MiCA authorization requirements", estimatedHours: 12 },
          { id: "mica-a3", title: "Whitepaper assessment", description: "Evaluate crypto-asset whitepaper requirements", estimatedHours: 8, featureLink: "/mica-whitepaper", featureName: "MiCA Whitepaper" },
        ],
      },
      {
        id: "mica-planning",
        phase: "planning",
        title: "Authorization Planning",
        description: "Prepare CASP authorization application and governance framework",
        status: "not_started",
        steps: [
          { id: "mica-p1", title: "Develop governance framework", description: "Establish management body requirements and fit-and-proper assessments", estimatedHours: 20, featureLink: "/dao-governance", featureName: "DAO Governance" },
          { id: "mica-p2", title: "Capital adequacy planning", description: "Calculate prudential requirements and safeguarding measures", estimatedHours: 12 },
          { id: "mica-p3", title: "Client asset protection plan", description: "Design segregation and custody arrangements", estimatedHours: 16, featureLink: "/proof-of-reserves", featureName: "Proof of Reserves" },
          { id: "mica-p4", title: "AML/CFT program design", description: "Develop MiCA-compliant AML procedures", estimatedHours: 20, featureLink: "/travel-rule", featureName: "Travel Rule Gateway" },
        ],
      },
      {
        id: "mica-implementation",
        phase: "implementation",
        title: "Compliance Implementation",
        description: "Deploy MiCA-compliant systems and processes",
        status: "not_started",
        steps: [
          { id: "mica-i1", title: "Implement market abuse controls", description: "Deploy market manipulation detection and prevention", estimatedHours: 24, featureLink: "/market-abuse", featureName: "Market Abuse Surveillance" },
          { id: "mica-i2", title: "Deploy disclosure systems", description: "Implement client disclosure and marketing compliance", estimatedHours: 16, featureLink: "/consent-hub?tab=records", featureName: "Consent Management" },
          { id: "mica-i3", title: "Establish complaint handling", description: "Create compliant complaint resolution procedures", estimatedHours: 8 },
          { id: "mica-i4", title: "Configure transaction reporting", description: "Set up regulatory reporting infrastructure", estimatedHours: 20, featureLink: "/regulator-submissions", featureName: "Regulator Submissions" },
        ],
      },
      {
        id: "mica-testing",
        phase: "testing",
        title: "Pre-Authorization Testing",
        description: "Validate compliance controls before regulatory submission",
        status: "not_started",
        steps: [
          { id: "mica-t1", title: "Mock regulatory inspection", description: "Simulate NCA review process", estimatedHours: 16 },
          { id: "mica-t2", title: "AML effectiveness testing", description: "Test transaction monitoring and SAR processes", estimatedHours: 12 },
          { id: "mica-t3", title: "Operational resilience testing", description: "Validate ICT risk management and business continuity", estimatedHours: 12 },
        ],
      },
      {
        id: "mica-audit",
        phase: "audit",
        title: "NCA Authorization",
        description: "Submit application and complete regulatory authorization process",
        status: "not_started",
        steps: [
          { id: "mica-au1", title: "Compile authorization package", description: "Prepare complete application documentation", estimatedHours: 24, featureLink: "/regulator-submissions", featureName: "Regulator Submissions" },
          { id: "mica-au2", title: "NCA engagement", description: "Respond to regulatory queries and requests", estimatedHours: 40 },
          { id: "mica-au3", title: "Address conditions", description: "Fulfill any authorization conditions", estimatedHours: 20 },
        ],
      },
    ],
  },
  {
    id: "dora",
    name: "DORA Compliance (EU)",
    shortName: "DORA",
    description: "Digital Operational Resilience Act for financial entities. Focus on ICT risk management, incident reporting, and third-party risk oversight.",
    icon: Scale,
    color: "text-orange-600",
    bgColor: "bg-orange-500/10",
    estimatedWeeks: 14,
    difficulty: "Advanced",
    businessTypes: ["Exchange", "Custodian", "DeFi", "Stablecoin"],
    completedMilestones: 0,
    milestones: [
      {
        id: "dora-assessment",
        phase: "assessment",
        title: "ICT Risk Assessment",
        description: "Comprehensive assessment of ICT risks and operational resilience",
        status: "not_started",
        steps: [
          { id: "dora-a1", title: "ICT asset inventory", description: "Map all ICT systems, dependencies, and critical functions", estimatedHours: 16, featureLink: "/data-inventory", featureName: "Data Inventory" },
          { id: "dora-a2", title: "ICT risk identification", description: "Identify threats, vulnerabilities, and risk scenarios", estimatedHours: 20, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "dora-a3", title: "Third-party ICT risk mapping", description: "Assess risks from ICT service providers", estimatedHours: 12, featureLink: "/vendor-management?tab=third-party", featureName: "Third-Party Risk" },
        ],
      },
      {
        id: "dora-planning",
        phase: "planning",
        title: "Resilience Framework Design",
        description: "Design comprehensive ICT risk management framework",
        status: "not_started",
        steps: [
          { id: "dora-p1", title: "ICT risk management policy", description: "Develop governance and risk management policies", estimatedHours: 16, featureLink: "/policies", featureName: "Policy Management" },
          { id: "dora-p2", title: "Incident management framework", description: "Design incident classification and response procedures", estimatedHours: 12, featureLink: "/incident-response", featureName: "Incident Response" },
          { id: "dora-p3", title: "Business continuity planning", description: "Develop ICT business continuity and recovery plans", estimatedHours: 16 },
          { id: "dora-p4", title: "Testing program design", description: "Plan threat-led penetration testing program", estimatedHours: 8 },
        ],
      },
      {
        id: "dora-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Deploy DORA-compliant ICT controls and monitoring",
        status: "not_started",
        steps: [
          { id: "dora-i1", title: "Deploy monitoring systems", description: "Implement continuous ICT monitoring and anomaly detection", estimatedHours: 24, featureLink: "/runtime-monitoring", featureName: "Runtime Monitoring" },
          { id: "dora-i2", title: "Incident reporting system", description: "Configure major incident reporting to authorities", estimatedHours: 12, featureLink: "/regulator-submissions", featureName: "Regulator Submissions" },
          { id: "dora-i3", title: "Third-party oversight", description: "Implement ICT TPP risk monitoring and exit strategies", estimatedHours: 16, featureLink: "/vendor-management", featureName: "Vendor Management" },
          { id: "dora-i4", title: "Information sharing setup", description: "Establish threat intelligence sharing arrangements", estimatedHours: 8 },
        ],
      },
      {
        id: "dora-testing",
        phase: "testing",
        title: "Resilience Testing",
        description: "Validate operational resilience through testing program",
        status: "not_started",
        steps: [
          { id: "dora-t1", title: "Vulnerability assessments", description: "Regular vulnerability scanning and assessment", estimatedHours: 16 },
          { id: "dora-t2", title: "Scenario-based testing", description: "Test business continuity and disaster recovery", estimatedHours: 20 },
          { id: "dora-t3", title: "Threat-led penetration testing", description: "TLPT for critical or important functions", estimatedHours: 24 },
        ],
      },
      {
        id: "dora-audit",
        phase: "audit",
        title: "Regulatory Validation",
        description: "Demonstrate compliance to competent authorities",
        status: "not_started",
        steps: [
          { id: "dora-au1", title: "Prepare compliance evidence", description: "Compile documentation for regulatory review", estimatedHours: 20, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "dora-au2", title: "Regulatory engagement", description: "Respond to authority information requests", estimatedHours: 24 },
        ],
      },
    ],
  },
  {
    id: "vasp-travel-rule",
    name: "VASP Travel Rule Compliance",
    shortName: "Travel Rule",
    description: "FATF Travel Rule compliance for virtual asset transfers. Implement secure information sharing for transactions above threshold.",
    icon: TrendingUp,
    color: "text-cyan-600",
    bgColor: "bg-cyan-500/10",
    estimatedWeeks: 10,
    difficulty: "Intermediate",
    businessTypes: ["Exchange", "Custodian", "DeFi"],
    completedMilestones: 0,
    milestones: [
      {
        id: "vasp-assessment",
        phase: "assessment",
        title: "Travel Rule Gap Assessment",
        description: "Evaluate current capabilities against Travel Rule requirements",
        status: "not_started",
        steps: [
          { id: "vasp-a1", title: "Jurisdiction mapping", description: "Identify applicable Travel Rule requirements by jurisdiction", estimatedHours: 12, featureLink: "/regulatory-intelligence", featureName: "Regulatory Intelligence" },
          { id: "vasp-a2", title: "Transaction flow analysis", description: "Map transaction types requiring Travel Rule compliance", estimatedHours: 8 },
          { id: "vasp-a3", title: "Counterparty VASP identification", description: "Assess methods for identifying beneficiary VASPs", estimatedHours: 8, featureLink: "/consortium", featureName: "VASP Consortium" },
        ],
      },
      {
        id: "vasp-planning",
        phase: "planning",
        title: "Solution Architecture",
        description: "Design Travel Rule compliance infrastructure",
        status: "not_started",
        steps: [
          { id: "vasp-p1", title: "Protocol selection", description: "Evaluate and select Travel Rule protocol (TRISA, OpenVASP, etc.)", estimatedHours: 12, featureLink: "/travel-rule", featureName: "Travel Rule Gateway" },
          { id: "vasp-p2", title: "Data handling procedures", description: "Design PII handling and storage procedures", estimatedHours: 8, featureLink: "/data-inventory", featureName: "Data Inventory" },
          { id: "vasp-p3", title: "Integration planning", description: "Plan integration with transaction processing systems", estimatedHours: 12 },
        ],
      },
      {
        id: "vasp-implementation",
        phase: "implementation",
        title: "Technical Implementation",
        description: "Deploy Travel Rule messaging and verification systems",
        status: "not_started",
        steps: [
          { id: "vasp-i1", title: "Deploy Travel Rule gateway", description: "Implement Travel Rule messaging infrastructure", estimatedHours: 24, featureLink: "/travel-rule", featureName: "Travel Rule Gateway" },
          { id: "vasp-i2", title: "VASP verification integration", description: "Connect to VASP verification services", estimatedHours: 16, featureLink: "/consortium", featureName: "VASP Consortium" },
          { id: "vasp-i3", title: "Transaction screening", description: "Implement threshold monitoring and screening", estimatedHours: 12, featureLink: "/blockchain-analytics", featureName: "Blockchain Analytics" },
          { id: "vasp-i4", title: "Secure data exchange", description: "Configure encrypted beneficiary data transmission", estimatedHours: 8 },
        ],
      },
      {
        id: "vasp-testing",
        phase: "testing",
        title: "Interoperability Testing",
        description: "Test Travel Rule message exchange with counterparty VASPs",
        status: "not_started",
        steps: [
          { id: "vasp-t1", title: "Protocol conformance testing", description: "Validate message format and protocol compliance", estimatedHours: 12 },
          { id: "vasp-t2", title: "Counterparty testing", description: "Test information exchange with partner VASPs", estimatedHours: 16 },
          { id: "vasp-t3", title: "Edge case handling", description: "Test unhosted wallet and sunrise issue scenarios", estimatedHours: 8 },
        ],
      },
      {
        id: "vasp-audit",
        phase: "audit",
        title: "Regulatory Certification",
        description: "Obtain regulatory approval for Travel Rule compliance",
        status: "not_started",
        steps: [
          { id: "vasp-au1", title: "Document compliance approach", description: "Prepare Travel Rule compliance documentation", estimatedHours: 12, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "vasp-au2", title: "Regulatory submission", description: "Submit compliance evidence to regulators", estimatedHours: 8, featureLink: "/regulator-submissions", featureName: "Regulator Submissions" },
        ],
      },
    ],
  },
  {
    id: "blockchain-security-audit",
    name: "Blockchain Security Audit Readiness",
    shortName: "Security Audit",
    description: "Comprehensive preparation for external smart contract and blockchain security audits by CertiK, Hacken, Quantstamp, OpenZeppelin, or Hashlock. Covers code quality, documentation, testing, and governance requirements.",
    icon: Shield,
    color: "text-violet-600",
    bgColor: "bg-violet-500/10",
    estimatedWeeks: 8,
    difficulty: "Advanced",
    businessTypes: ["DeFi", "Exchange", "NFT", "DAO", "Stablecoin"],
    completedMilestones: 0,
    milestones: [
      {
        id: "bsa-assessment",
        phase: "assessment",
        title: "Pre-Audit Assessment",
        description: "Evaluate codebase readiness and identify gaps before engaging external auditors",
        status: "not_started",
        steps: [
          { id: "bsa-a1", title: "Smart contract inventory", description: "Document all deployed and to-be-audited contracts with version control", estimatedHours: 8, featureLink: "/data-inventory", featureName: "Data Inventory" },
          { id: "bsa-a2", title: "Code quality baseline", description: "Run static analysis tools (Slither, Mythril) and document known issues", estimatedHours: 12 },
          { id: "bsa-a3", title: "Test coverage analysis", description: "Measure unit/integration test coverage and identify gaps", estimatedHours: 8 },
          { id: "bsa-a4", title: "Dependency audit", description: "Review third-party libraries and their security status", estimatedHours: 6, featureLink: "/vendor-management", featureName: "Vendor Management" },
          { id: "bsa-a5", title: "Access control review", description: "Document privileged roles, admin functions, and upgrade mechanisms", estimatedHours: 8, featureLink: "/access-control", featureName: "Access Control" },
        ],
      },
      {
        id: "bsa-planning",
        phase: "planning",
        title: "Audit Preparation Planning",
        description: "Select auditor and prepare comprehensive documentation package",
        status: "not_started",
        steps: [
          { id: "bsa-p1", title: "Auditor selection", description: "Compare CertiK, Hacken, Quantstamp, OpenZeppelin, Hashlock based on expertise, timeline, and cost", estimatedHours: 12, featureLink: "/blockchain-audit-readiness", featureName: "Blockchain Audit Readiness" },
          { id: "bsa-p2", title: "Scope definition", description: "Define audit scope, in-scope contracts, and excluded components", estimatedHours: 6 },
          { id: "bsa-p3", title: "Architecture documentation", description: "Create system architecture diagrams and data flow documentation", estimatedHours: 16, featureLink: "/policies", featureName: "Policy Management" },
          { id: "bsa-p4", title: "Threat model development", description: "Document known threats, attack vectors, and security assumptions", estimatedHours: 12 },
          { id: "bsa-p5", title: "Evidence package preparation", description: "Compile test results, deployment scripts, and configuration documentation", estimatedHours: 10, featureLink: "/evidence-library", featureName: "Evidence Library" },
        ],
      },
      {
        id: "bsa-implementation",
        phase: "implementation",
        title: "Pre-Audit Remediation",
        description: "Address known issues and strengthen security controls before audit",
        status: "not_started",
        steps: [
          { id: "bsa-i1", title: "Critical issue remediation", description: "Fix high/critical findings from internal security review", estimatedHours: 24 },
          { id: "bsa-i2", title: "Test suite enhancement", description: "Add fuzzing tests, invariant tests, and edge case coverage", estimatedHours: 20 },
          { id: "bsa-i3", title: "Access control hardening", description: "Implement timelocks, multisig, and pause mechanisms", estimatedHours: 16, featureLink: "/access-control", featureName: "Access Control" },
          { id: "bsa-i4", title: "Documentation completion", description: "Complete NatSpec comments, README files, and deployment guides", estimatedHours: 12 },
          { id: "bsa-i5", title: "Incident response planning", description: "Prepare emergency response procedures and circuit breakers", estimatedHours: 10, featureLink: "/incident-response", featureName: "Incident Response" },
        ],
      },
      {
        id: "bsa-testing",
        phase: "testing",
        title: "Internal Security Review",
        description: "Conduct thorough internal review before external audit",
        status: "not_started",
        steps: [
          { id: "bsa-t1", title: "Automated security scan", description: "Run comprehensive automated security analysis", estimatedHours: 8 },
          { id: "bsa-t2", title: "Manual code review", description: "Internal team review of critical functions and logic", estimatedHours: 24 },
          { id: "bsa-t3", title: "Economic attack simulation", description: "Test for flash loan attacks, oracle manipulation, MEV exposure", estimatedHours: 16 },
          { id: "bsa-t4", title: "Mainnet fork testing", description: "Test contract behavior on mainnet fork with real conditions", estimatedHours: 12 },
        ],
      },
      {
        id: "bsa-audit",
        phase: "audit",
        title: "External Audit Execution",
        description: "Engage auditor and manage the audit process",
        status: "not_started",
        steps: [
          { id: "bsa-au1", title: "Kick-off meeting", description: "Initial meeting with auditor team to review scope and timeline", estimatedHours: 4 },
          { id: "bsa-au2", title: "Q&A support", description: "Respond to auditor questions and provide clarifications", estimatedHours: 20 },
          { id: "bsa-au3", title: "Finding triage", description: "Review preliminary findings and prioritize remediation", estimatedHours: 12, featureLink: "/audit-findings", featureName: "Audit Findings" },
          { id: "bsa-au4", title: "Remediation implementation", description: "Fix issues identified by auditors", estimatedHours: 40 },
          { id: "bsa-au5", title: "Re-audit verification", description: "Auditor verification of remediated issues", estimatedHours: 8 },
        ],
      },
      {
        id: "bsa-maintenance",
        phase: "maintenance",
        title: "Post-Audit Management",
        description: "Maintain security posture and manage audit artifacts",
        status: "not_started",
        steps: [
          { id: "bsa-m1", title: "Audit report publication", description: "Review and publish audit report appropriately", estimatedHours: 4 },
          { id: "bsa-m2", title: "Bug bounty program", description: "Launch or update bug bounty program based on audit findings", estimatedHours: 8 },
          { id: "bsa-m3", title: "Continuous monitoring", description: "Implement on-chain monitoring for audited contracts", estimatedHours: 12, featureLink: "/blockchain-analytics", featureName: "Blockchain Analytics" },
          { id: "bsa-m4", title: "Re-audit scheduling", description: "Plan for periodic re-audits and upgrade audits", estimatedHours: 4, featureLink: "/compliance-calendar", featureName: "Compliance Calendar" },
        ],
      },
    ],
  },
  {
    id: "sox404",
    name: "SOX 404 Internal Controls",
    shortName: "SOX 404",
    description: "Sarbanes-Oxley Section 404 compliance for internal controls over financial reporting. Required for public companies and those preparing for IPO.",
    icon: Building2,
    color: "text-stone-600",
    bgColor: "bg-stone-500/10",
    estimatedWeeks: 20,
    difficulty: "Expert",
    businessTypes: ["Exchange", "Custodian"],
    completedMilestones: 0,
    milestones: [
      {
        id: "sox-assessment",
        phase: "assessment",
        title: "ICFR Scoping Assessment",
        description: "Identify and scope internal controls over financial reporting",
        status: "not_started",
        steps: [
          { id: "sox-a1", title: "Financial statement risk assessment", description: "Identify material accounts and significant processes", estimatedHours: 16, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "sox-a2", title: "Control environment evaluation", description: "Assess tone at the top, organizational structure, and competencies", estimatedHours: 12 },
          { id: "sox-a3", title: "IT general controls scoping", description: "Identify IT systems supporting financial reporting", estimatedHours: 10, featureLink: "/data-inventory", featureName: "Data Inventory" },
          { id: "sox-a4", title: "Risk of material misstatement", description: "Document risks at assertion level for each significant account", estimatedHours: 14 },
        ],
      },
      {
        id: "sox-planning",
        phase: "planning",
        title: "Control Design & Documentation",
        description: "Design and document controls to address identified risks",
        status: "not_started",
        steps: [
          { id: "sox-p1", title: "Control matrix development", description: "Create comprehensive control matrix with objectives and activities", estimatedHours: 24, featureLink: "/policies", featureName: "Policy Management" },
          { id: "sox-p2", title: "Process narratives", description: "Document business process flows and control points", estimatedHours: 20 },
          { id: "sox-p3", title: "IT control documentation", description: "Document IT general controls and application controls", estimatedHours: 16, featureLink: "/access-control", featureName: "Access Control" },
          { id: "sox-p4", title: "Testing strategy", description: "Develop control testing approach and sample sizes", estimatedHours: 10 },
        ],
      },
      {
        id: "sox-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Implement and operationalize SOX controls",
        status: "not_started",
        steps: [
          { id: "sox-i1", title: "Control owner assignment", description: "Assign and train control owners for each control", estimatedHours: 12 },
          { id: "sox-i2", title: "Evidence collection process", description: "Establish systematic evidence collection procedures", estimatedHours: 16, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "sox-i3", title: "Segregation of duties", description: "Implement and verify segregation of duties controls", estimatedHours: 14 },
          { id: "sox-i4", title: "Journal entry controls", description: "Establish controls over journal entries and adjustments", estimatedHours: 10 },
        ],
      },
      {
        id: "sox-testing",
        phase: "testing",
        title: "Control Testing",
        description: "Test control design and operating effectiveness",
        status: "not_started",
        steps: [
          { id: "sox-t1", title: "Design effectiveness testing", description: "Test whether controls are designed to address risks", estimatedHours: 20 },
          { id: "sox-t2", title: "Operating effectiveness testing", description: "Test whether controls operate as designed over time", estimatedHours: 32, featureLink: "/audit-findings", featureName: "Audit Findings" },
          { id: "sox-t3", title: "Deficiency evaluation", description: "Evaluate and classify control deficiencies", estimatedHours: 12 },
        ],
      },
      {
        id: "sox-audit",
        phase: "audit",
        title: "External Audit Support",
        description: "Support external auditor's SOX 404 examination",
        status: "not_started",
        steps: [
          { id: "sox-au1", title: "Management assessment", description: "Complete management's assessment of ICFR", estimatedHours: 16 },
          { id: "sox-au2", title: "Auditor coordination", description: "Coordinate with external auditor on testing approach", estimatedHours: 24, featureLink: "/auditor-workspace", featureName: "Auditor Workspace" },
          { id: "sox-au3", title: "Remediation tracking", description: "Track and remediate identified deficiencies", estimatedHours: 20 },
        ],
      },
    ],
  },
  {
    id: "fedramp",
    name: "FedRAMP Authorization",
    shortName: "FedRAMP",
    description: "Federal Risk and Authorization Management Program for cloud service providers selling to US government agencies. Rigorous security assessment and continuous monitoring.",
    icon: ShieldAlert,
    color: "text-blue-700",
    bgColor: "bg-blue-600/10",
    estimatedWeeks: 36,
    difficulty: "Expert",
    businessTypes: ["Exchange", "Custodian", "DeFi"],
    completedMilestones: 0,
    milestones: [
      {
        id: "fedramp-assessment",
        phase: "assessment",
        title: "FedRAMP Readiness Assessment",
        description: "Evaluate readiness for FedRAMP authorization process",
        status: "not_started",
        steps: [
          { id: "fedramp-a1", title: "Impact level determination", description: "Determine Low, Moderate, or High impact level", estimatedHours: 8 },
          { id: "fedramp-a2", title: "Gap analysis against NIST 800-53", description: "Assess current controls against FedRAMP baseline", estimatedHours: 24, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "fedramp-a3", title: "Authorization path selection", description: "Choose JAB or Agency authorization path", estimatedHours: 6 },
          { id: "fedramp-a4", title: "3PAO selection", description: "Identify and engage Third-Party Assessment Organization", estimatedHours: 12 },
        ],
      },
      {
        id: "fedramp-planning",
        phase: "planning",
        title: "Documentation Development",
        description: "Develop comprehensive FedRAMP documentation package",
        status: "not_started",
        steps: [
          { id: "fedramp-p1", title: "System Security Plan (SSP)", description: "Develop detailed SSP documenting all controls", estimatedHours: 80, featureLink: "/policies", featureName: "Policy Management" },
          { id: "fedramp-p2", title: "Security Assessment Plan (SAP)", description: "Create assessment plan with 3PAO", estimatedHours: 24 },
          { id: "fedramp-p3", title: "POA&M development", description: "Document Plan of Action and Milestones for gaps", estimatedHours: 16 },
          { id: "fedramp-p4", title: "Boundary documentation", description: "Define and document authorization boundary", estimatedHours: 12 },
        ],
      },
      {
        id: "fedramp-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Implement FedRAMP security controls",
        status: "not_started",
        steps: [
          { id: "fedramp-i1", title: "Access control implementation", description: "Implement AC family controls", estimatedHours: 32, featureLink: "/access-control", featureName: "Access Control" },
          { id: "fedramp-i2", title: "Audit and accountability", description: "Implement AU family controls", estimatedHours: 24, featureLink: "/audit-log", featureName: "Audit Log" },
          { id: "fedramp-i3", title: "Incident response capability", description: "Implement IR family controls", estimatedHours: 20, featureLink: "/incident-response", featureName: "Incident Response" },
          { id: "fedramp-i4", title: "Continuous monitoring setup", description: "Establish ConMon capabilities", estimatedHours: 28, featureLink: "/runtime-monitoring", featureName: "Runtime Monitoring" },
        ],
      },
      {
        id: "fedramp-testing",
        phase: "testing",
        title: "Security Assessment",
        description: "Complete 3PAO security assessment",
        status: "not_started",
        steps: [
          { id: "fedramp-t1", title: "3PAO assessment execution", description: "Support 3PAO during assessment activities", estimatedHours: 60 },
          { id: "fedramp-t2", title: "Penetration testing", description: "Complete required penetration testing", estimatedHours: 24 },
          { id: "fedramp-t3", title: "SAR review", description: "Review Security Assessment Report and remediate findings", estimatedHours: 20, featureLink: "/audit-findings", featureName: "Audit Findings" },
        ],
      },
      {
        id: "fedramp-audit",
        phase: "audit",
        title: "Authorization Process",
        description: "Complete FedRAMP authorization with JAB or Agency",
        status: "not_started",
        steps: [
          { id: "fedramp-au1", title: "Package submission", description: "Submit authorization package to FedRAMP PMO", estimatedHours: 16, featureLink: "/regulator-submissions", featureName: "Regulator Submissions" },
          { id: "fedramp-au2", title: "Review and response", description: "Respond to reviewer questions and concerns", estimatedHours: 40 },
          { id: "fedramp-au3", title: "ATO achievement", description: "Receive Authority to Operate", estimatedHours: 8 },
        ],
      },
      {
        id: "fedramp-maintenance",
        phase: "maintenance",
        title: "Continuous Monitoring",
        description: "Maintain FedRAMP authorization through continuous monitoring",
        status: "not_started",
        steps: [
          { id: "fedramp-m1", title: "Monthly ConMon reporting", description: "Submit monthly continuous monitoring deliverables", estimatedHours: 8 },
          { id: "fedramp-m2", title: "Annual assessment", description: "Complete annual security assessment", estimatedHours: 40 },
          { id: "fedramp-m3", title: "Significant change management", description: "Process significant changes through FedRAMP", estimatedHours: 12 },
        ],
      },
    ],
  },
  {
    id: "cmmc",
    name: "CMMC Level 2 Certification",
    shortName: "CMMC",
    description: "Cybersecurity Maturity Model Certification for defense industrial base contractors. Protects Controlled Unclassified Information (CUI) in non-federal systems.",
    icon: Shield,
    color: "text-gray-700",
    bgColor: "bg-gray-600/10",
    estimatedWeeks: 24,
    difficulty: "Advanced",
    businessTypes: ["Exchange", "Custodian"],
    completedMilestones: 0,
    milestones: [
      {
        id: "cmmc-assessment",
        phase: "assessment",
        title: "Scoping Assessment",
        description: "Identify CUI flows and define assessment boundary",
        status: "not_started",
        steps: [
          { id: "cmmc-a1", title: "CUI identification", description: "Identify all CUI within the organization", estimatedHours: 16, featureLink: "/data-inventory", featureName: "Data Inventory" },
          { id: "cmmc-a2", title: "Asset inventory", description: "Inventory all assets processing, storing, or transmitting CUI", estimatedHours: 12 },
          { id: "cmmc-a3", title: "Gap analysis", description: "Assess current state against NIST SP 800-171 controls", estimatedHours: 20, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "cmmc-a4", title: "C3PAO selection", description: "Select Certified Third-Party Assessment Organization", estimatedHours: 8 },
        ],
      },
      {
        id: "cmmc-planning",
        phase: "planning",
        title: "SSP and POAM Development",
        description: "Create System Security Plan and remediation plan",
        status: "not_started",
        steps: [
          { id: "cmmc-p1", title: "System Security Plan", description: "Document how each control is implemented", estimatedHours: 40, featureLink: "/policies", featureName: "Policy Management" },
          { id: "cmmc-p2", title: "Plan of Action and Milestones", description: "Document remediation plan for gaps", estimatedHours: 16 },
          { id: "cmmc-p3", title: "Network architecture", description: "Document network diagrams and data flows", estimatedHours: 12 },
        ],
      },
      {
        id: "cmmc-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Implement required NIST 800-171 controls",
        status: "not_started",
        steps: [
          { id: "cmmc-i1", title: "Access control", description: "Implement access control family requirements", estimatedHours: 24, featureLink: "/access-control", featureName: "Access Control" },
          { id: "cmmc-i2", title: "Audit and accountability", description: "Implement audit logging requirements", estimatedHours: 20, featureLink: "/audit-log", featureName: "Audit Log" },
          { id: "cmmc-i3", title: "Configuration management", description: "Implement secure configuration baselines", estimatedHours: 16 },
          { id: "cmmc-i4", title: "Incident response", description: "Establish incident response capability", estimatedHours: 16, featureLink: "/incident-response", featureName: "Incident Response" },
        ],
      },
      {
        id: "cmmc-testing",
        phase: "testing",
        title: "Self-Assessment",
        description: "Conduct internal assessment prior to C3PAO engagement",
        status: "not_started",
        steps: [
          { id: "cmmc-t1", title: "Control testing", description: "Test all 110 practices internally", estimatedHours: 32 },
          { id: "cmmc-t2", title: "Evidence collection", description: "Gather evidence for each practice", estimatedHours: 24, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "cmmc-t3", title: "Mock assessment", description: "Conduct mock C3PAO assessment", estimatedHours: 16 },
        ],
      },
      {
        id: "cmmc-audit",
        phase: "audit",
        title: "C3PAO Certification Assessment",
        description: "Complete certification assessment with C3PAO",
        status: "not_started",
        steps: [
          { id: "cmmc-au1", title: "Assessment preparation", description: "Prepare for C3PAO arrival", estimatedHours: 12 },
          { id: "cmmc-au2", title: "On-site assessment", description: "Support C3PAO during assessment", estimatedHours: 40 },
          { id: "cmmc-au3", title: "Remediation", description: "Address any findings from assessment", estimatedHours: 20, featureLink: "/audit-findings", featureName: "Audit Findings" },
        ],
      },
    ],
  },
  {
    id: "tisax",
    name: "TISAX Certification",
    shortName: "TISAX",
    description: "Trusted Information Security Assessment Exchange for automotive industry suppliers. Required for sharing sensitive information with OEMs.",
    icon: Car,
    color: "text-zinc-600",
    bgColor: "bg-zinc-500/10",
    estimatedWeeks: 18,
    difficulty: "Advanced",
    businessTypes: ["Exchange", "Custodian", "DeFi"],
    completedMilestones: 0,
    milestones: [
      {
        id: "tisax-assessment",
        phase: "assessment",
        title: "TISAX Readiness Assessment",
        description: "Determine assessment level and conduct gap analysis",
        status: "not_started",
        steps: [
          { id: "tisax-a1", title: "Assessment level determination", description: "Determine AL1, AL2, or AL3 based on data sensitivity", estimatedHours: 8 },
          { id: "tisax-a2", title: "Self-assessment", description: "Complete VDA ISA catalog self-assessment", estimatedHours: 24, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "tisax-a3", title: "Gap identification", description: "Identify gaps against VDA ISA requirements", estimatedHours: 16 },
          { id: "tisax-a4", title: "Provider registration", description: "Register on ENX portal and select audit provider", estimatedHours: 6 },
        ],
      },
      {
        id: "tisax-planning",
        phase: "planning",
        title: "ISMS Documentation",
        description: "Develop ISMS documentation aligned with VDA ISA",
        status: "not_started",
        steps: [
          { id: "tisax-p1", title: "Information security policies", description: "Develop policies meeting VDA ISA requirements", estimatedHours: 24, featureLink: "/policies", featureName: "Policy Management" },
          { id: "tisax-p2", title: "Prototype protection", description: "Document prototype and product protection controls", estimatedHours: 16 },
          { id: "tisax-p3", title: "Third-party management", description: "Document supplier security requirements", estimatedHours: 12, featureLink: "/vendor-management", featureName: "Vendor Management" },
        ],
      },
      {
        id: "tisax-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Implement TISAX-specific controls",
        status: "not_started",
        steps: [
          { id: "tisax-i1", title: "Physical security", description: "Implement prototype protection and physical controls", estimatedHours: 20 },
          { id: "tisax-i2", title: "Access management", description: "Implement need-to-know access controls", estimatedHours: 18, featureLink: "/access-control", featureName: "Access Control" },
          { id: "tisax-i3", title: "Data protection", description: "Implement data classification and handling", estimatedHours: 16, featureLink: "/data-inventory", featureName: "Data Inventory" },
        ],
      },
      {
        id: "tisax-testing",
        phase: "testing",
        title: "Internal Audit",
        description: "Conduct internal audit against VDA ISA",
        status: "not_started",
        steps: [
          { id: "tisax-t1", title: "Internal ISMS audit", description: "Audit ISMS effectiveness", estimatedHours: 16 },
          { id: "tisax-t2", title: "Management review", description: "Conduct management review of ISMS", estimatedHours: 8 },
          { id: "tisax-t3", title: "Corrective actions", description: "Address findings from internal audit", estimatedHours: 12, featureLink: "/audit-findings", featureName: "Audit Findings" },
        ],
      },
      {
        id: "tisax-audit",
        phase: "audit",
        title: "TISAX Assessment",
        description: "Complete TISAX assessment with accredited provider",
        status: "not_started",
        steps: [
          { id: "tisax-au1", title: "Document review", description: "Audit provider reviews ISMS documentation", estimatedHours: 16 },
          { id: "tisax-au2", title: "On-site assessment", description: "Support on-site assessment activities", estimatedHours: 24 },
          { id: "tisax-au3", title: "Label issuance", description: "Receive TISAX label on ENX portal", estimatedHours: 4 },
        ],
      },
    ],
  },
  {
    id: "hitrust",
    name: "HITRUST CSF Certification",
    shortName: "HITRUST",
    description: "Healthcare Information Trust Alliance Common Security Framework. Integrates multiple regulatory requirements for healthcare organizations and their business associates.",
    icon: Heart,
    color: "text-pink-600",
    bgColor: "bg-pink-600/10",
    estimatedWeeks: 22,
    difficulty: "Expert",
    businessTypes: ["Exchange", "Custodian", "DeFi"],
    completedMilestones: 0,
    milestones: [
      {
        id: "hitrust-assessment",
        phase: "assessment",
        title: "HITRUST Readiness",
        description: "Assess readiness and select appropriate certification level",
        status: "not_started",
        steps: [
          { id: "hitrust-a1", title: "Certification type selection", description: "Choose e1, i1, or r2 certification based on risk profile", estimatedHours: 8 },
          { id: "hitrust-a2", title: "Scoping questionnaire", description: "Complete MyCSF scoping questionnaire", estimatedHours: 12 },
          { id: "hitrust-a3", title: "Gap assessment", description: "Assess current state against selected requirements", estimatedHours: 24, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "hitrust-a4", title: "External assessor selection", description: "Select HITRUST authorized assessor", estimatedHours: 8 },
        ],
      },
      {
        id: "hitrust-planning",
        phase: "planning",
        title: "CSF Implementation Planning",
        description: "Plan implementation of HITRUST CSF requirements",
        status: "not_started",
        steps: [
          { id: "hitrust-p1", title: "Policy framework", description: "Align policies with HITRUST CSF domains", estimatedHours: 32, featureLink: "/policies", featureName: "Policy Management" },
          { id: "hitrust-p2", title: "Control mapping", description: "Map existing controls to HITRUST requirements", estimatedHours: 20 },
          { id: "hitrust-p3", title: "Remediation roadmap", description: "Create remediation plan for gaps", estimatedHours: 12 },
        ],
      },
      {
        id: "hitrust-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Implement HITRUST CSF controls across all domains",
        status: "not_started",
        steps: [
          { id: "hitrust-i1", title: "Access control (01.x)", description: "Implement Domain 1 access control requirements", estimatedHours: 24, featureLink: "/access-control", featureName: "Access Control" },
          { id: "hitrust-i2", title: "Risk management (03.x)", description: "Implement risk management program", estimatedHours: 20, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "hitrust-i3", title: "Audit logging (09.x)", description: "Implement audit logging and monitoring", estimatedHours: 18, featureLink: "/audit-log", featureName: "Audit Log" },
          { id: "hitrust-i4", title: "Incident management (11.x)", description: "Implement incident response procedures", estimatedHours: 16, featureLink: "/incident-response", featureName: "Incident Response" },
        ],
      },
      {
        id: "hitrust-testing",
        phase: "testing",
        title: "Self-Assessment",
        description: "Complete HITRUST self-assessment in MyCSF",
        status: "not_started",
        steps: [
          { id: "hitrust-t1", title: "MyCSF self-assessment", description: "Complete self-assessment in HITRUST MyCSF portal", estimatedHours: 32 },
          { id: "hitrust-t2", title: "Evidence upload", description: "Upload evidence for each requirement", estimatedHours: 24, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "hitrust-t3", title: "Internal review", description: "Review scoring and address low-scoring areas", estimatedHours: 12 },
        ],
      },
      {
        id: "hitrust-audit",
        phase: "audit",
        title: "External Validation",
        description: "Complete validated assessment with external assessor",
        status: "not_started",
        steps: [
          { id: "hitrust-au1", title: "Assessor engagement", description: "Kick off validated assessment", estimatedHours: 8 },
          { id: "hitrust-au2", title: "Testing and validation", description: "Support assessor testing activities", estimatedHours: 40 },
          { id: "hitrust-au3", title: "HITRUST QA review", description: "Support HITRUST quality assurance review", estimatedHours: 16 },
          { id: "hitrust-au4", title: "Certification issuance", description: "Receive HITRUST certification", estimatedHours: 4 },
        ],
      },
    ],
  },
  {
    id: "nerc-cip",
    name: "NERC CIP Compliance",
    shortName: "NERC CIP",
    description: "North American Electric Reliability Corporation Critical Infrastructure Protection standards for bulk electric system cyber security.",
    icon: Zap,
    color: "text-amber-600",
    bgColor: "bg-amber-600/10",
    estimatedWeeks: 28,
    difficulty: "Expert",
    businessTypes: ["Exchange", "Custodian"],
    completedMilestones: 0,
    milestones: [
      {
        id: "nerc-assessment",
        phase: "assessment",
        title: "BES Cyber System Identification",
        description: "Identify and categorize Bulk Electric System Cyber Systems",
        status: "not_started",
        steps: [
          { id: "nerc-a1", title: "Asset identification", description: "Identify all BES Cyber Assets and Systems", estimatedHours: 24, featureLink: "/data-inventory", featureName: "Data Inventory" },
          { id: "nerc-a2", title: "Impact rating", description: "Categorize systems as High, Medium, or Low impact", estimatedHours: 16 },
          { id: "nerc-a3", title: "Gap analysis", description: "Assess current state against CIP standards", estimatedHours: 20, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "nerc-a4", title: "Electronic Security Perimeter", description: "Define ESP boundaries", estimatedHours: 12 },
        ],
      },
      {
        id: "nerc-planning",
        phase: "planning",
        title: "Compliance Program Development",
        description: "Develop comprehensive CIP compliance program",
        status: "not_started",
        steps: [
          { id: "nerc-p1", title: "Security management controls", description: "Develop CIP-003 security management policies", estimatedHours: 24, featureLink: "/policies", featureName: "Policy Management" },
          { id: "nerc-p2", title: "Personnel and training", description: "Develop CIP-004 training and personnel risk program", estimatedHours: 16 },
          { id: "nerc-p3", title: "Physical security plan", description: "Develop CIP-006 physical security program", estimatedHours: 20 },
          { id: "nerc-p4", title: "Recovery plans", description: "Develop CIP-009 recovery plans for BES Cyber Systems", estimatedHours: 18 },
        ],
      },
      {
        id: "nerc-implementation",
        phase: "implementation",
        title: "CIP Control Implementation",
        description: "Implement CIP-002 through CIP-014 requirements",
        status: "not_started",
        steps: [
          { id: "nerc-i1", title: "Electronic access controls", description: "Implement CIP-005 electronic access controls", estimatedHours: 32, featureLink: "/access-control", featureName: "Access Control" },
          { id: "nerc-i2", title: "Security management", description: "Implement CIP-007 system security management", estimatedHours: 28 },
          { id: "nerc-i3", title: "Incident reporting", description: "Implement CIP-008 incident reporting capability", estimatedHours: 20, featureLink: "/incident-response", featureName: "Incident Response" },
          { id: "nerc-i4", title: "Configuration management", description: "Implement CIP-010 configuration management", estimatedHours: 24 },
        ],
      },
      {
        id: "nerc-testing",
        phase: "testing",
        title: "Internal Compliance Assessment",
        description: "Conduct internal assessment of CIP compliance",
        status: "not_started",
        steps: [
          { id: "nerc-t1", title: "Evidence collection", description: "Gather evidence for all CIP requirements", estimatedHours: 32, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "nerc-t2", title: "Internal audit", description: "Conduct internal CIP compliance audit", estimatedHours: 24 },
          { id: "nerc-t3", title: "Remediation", description: "Address findings from internal audit", estimatedHours: 20, featureLink: "/audit-findings", featureName: "Audit Findings" },
        ],
      },
      {
        id: "nerc-audit",
        phase: "audit",
        title: "Regional Entity Audit",
        description: "Support Regional Entity compliance audit",
        status: "not_started",
        steps: [
          { id: "nerc-au1", title: "Audit preparation", description: "Prepare for Regional Entity audit", estimatedHours: 24 },
          { id: "nerc-au2", title: "Audit support", description: "Support auditors during on-site activities", estimatedHours: 40 },
          { id: "nerc-au3", title: "Mitigation plan", description: "Address any potential non-compliance", estimatedHours: 20 },
        ],
      },
      {
        id: "nerc-maintenance",
        phase: "maintenance",
        title: "Continuous Compliance",
        description: "Maintain ongoing CIP compliance",
        status: "not_started",
        steps: [
          { id: "nerc-m1", title: "Annual training", description: "Complete annual CIP training requirements", estimatedHours: 8 },
          { id: "nerc-m2", title: "Self-certifications", description: "Complete required self-certifications", estimatedHours: 12 },
          { id: "nerc-m3", title: "Evidence retention", description: "Maintain evidence per retention requirements", estimatedHours: 16, featureLink: "/evidence-library", featureName: "Evidence Library" },
        ],
      },
    ],
  },
  {
    id: "eu-ai-act",
    name: "EU AI Act Compliance",
    shortName: "EU AI Act",
    description: "Achieve compliance with the European Union Artificial Intelligence Act. Required for organizations deploying AI systems in the EU market.",
    icon: Bot,
    color: "text-purple-600",
    bgColor: "bg-purple-500/10",
    estimatedWeeks: 16,
    difficulty: "Advanced",
    businessTypes: ["Exchange", "DeFi", "Stablecoin", "NFT"],
    completedMilestones: 0,
    milestones: [
      {
        id: "ai-act-assessment",
        phase: "assessment",
        title: "AI System Classification",
        description: "Classify AI systems according to EU AI Act risk categories",
        status: "not_started",
        steps: [
          { id: "ai-a1", title: "AI system inventory", description: "Create comprehensive inventory of all AI systems in use", estimatedHours: 16, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "ai-a2", title: "Risk classification assessment", description: "Classify each AI system as prohibited, high-risk, limited-risk, or minimal-risk", estimatedHours: 12, featureLink: "/controls-library?framework=EU%20AI%20Act", featureName: "Controls Library" },
          { id: "ai-a3", title: "Annex III mapping", description: "Map high-risk AI systems against Annex III use cases", estimatedHours: 8, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "ai-a4", title: "Prohibited practice screening", description: "Screen for prohibited AI practices per Article 5", estimatedHours: 6, featureLink: "/controls-library?framework=EU%20AI%20Act", featureName: "Controls Library" },
        ],
      },
      {
        id: "ai-act-planning",
        phase: "planning",
        title: "Compliance Framework Design",
        description: "Design AI governance framework aligned with EU AI Act requirements",
        status: "not_started",
        steps: [
          { id: "ai-p1", title: "AI governance structure", description: "Establish AI ethics board and governance roles", estimatedHours: 12, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "ai-p2", title: "Risk management system", description: "Design AI risk management system per Article 9", estimatedHours: 16, featureLink: "/playbooks?category=AI%20Governance", featureName: "Playbooks" },
          { id: "ai-p3", title: "Technical documentation plan", description: "Plan comprehensive technical documentation per Annex IV", estimatedHours: 10, featureLink: "/policies", featureName: "Policy Management" },
          { id: "ai-p4", title: "Human oversight framework", description: "Design human oversight mechanisms for high-risk AI", estimatedHours: 8, featureLink: "/ai-governance", featureName: "AI Governance" },
        ],
      },
      {
        id: "ai-act-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Implement AI Act controls and documentation requirements",
        status: "not_started",
        steps: [
          { id: "ai-i1", title: "Data governance implementation", description: "Implement training data quality and governance controls", estimatedHours: 20, featureLink: "/data-discovery", featureName: "Data Discovery" },
          { id: "ai-i2", title: "Transparency measures", description: "Deploy transparency and explainability mechanisms", estimatedHours: 16, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "ai-i3", title: "Bias testing framework", description: "Implement fairness testing and bias detection", estimatedHours: 14, featureLink: "/controls-library?framework=EU%20AI%20Act", featureName: "Controls Library" },
          { id: "ai-i4", title: "Logging and audit trails", description: "Deploy AI decision logging and audit capabilities", estimatedHours: 12, featureLink: "/audit-log", featureName: "Audit Log" },
        ],
      },
      {
        id: "ai-act-testing",
        phase: "testing",
        title: "Conformity Assessment",
        description: "Conduct conformity assessment for high-risk AI systems",
        status: "not_started",
        steps: [
          { id: "ai-t1", title: "Internal conformity assessment", description: "Perform self-assessment against Annex VI requirements", estimatedHours: 24, featureLink: "/audit-findings", featureName: "Audit Findings" },
          { id: "ai-t2", title: "Third-party assessment", description: "Engage notified body for high-risk systems if required", estimatedHours: 40 },
          { id: "ai-t3", title: "Remediate gaps", description: "Address non-conformities identified during assessment", estimatedHours: 20, featureLink: "/incidents", featureName: "Incidents" },
        ],
      },
      {
        id: "ai-act-audit",
        phase: "audit",
        title: "Registration & Market Surveillance",
        description: "Complete EU database registration and prepare for market surveillance",
        status: "not_started",
        steps: [
          { id: "ai-au1", title: "EU database registration", description: "Register high-risk AI systems in EU database", estimatedHours: 8 },
          { id: "ai-au2", title: "CE marking preparation", description: "Prepare for CE conformity marking", estimatedHours: 12 },
          { id: "ai-au3", title: "Market surveillance readiness", description: "Establish procedures for market surveillance cooperation", estimatedHours: 16, featureLink: "/evidence-library", featureName: "Evidence Library" },
        ],
      },
    ],
  },
  {
    id: "nist-ai-rmf",
    name: "NIST AI RMF Implementation",
    shortName: "NIST AI RMF",
    description: "Implement the NIST AI Risk Management Framework for trustworthy AI. Voluntary framework widely adopted in the US and globally.",
    icon: Target,
    color: "text-indigo-600",
    bgColor: "bg-indigo-500/10",
    estimatedWeeks: 14,
    difficulty: "Intermediate",
    businessTypes: ["Exchange", "DeFi", "Custodian", "Stablecoin"],
    completedMilestones: 0,
    milestones: [
      {
        id: "nist-ai-assessment",
        phase: "assessment",
        title: "AI Context Mapping",
        description: "Map AI systems and establish organizational context per MAP function",
        status: "not_started",
        steps: [
          { id: "nist-a1", title: "AI system inventory", description: "Catalog all AI systems with purpose and users", estimatedHours: 12, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "nist-a2", title: "Stakeholder analysis", description: "Identify AI stakeholders and their requirements", estimatedHours: 8, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "nist-a3", title: "Impact mapping", description: "Assess potential positive and negative AI impacts", estimatedHours: 10, featureLink: "/controls-library?framework=NIST%20AI%20RMF", featureName: "Controls Library" },
          { id: "nist-a4", title: "Data characterization", description: "Document training data characteristics and lineage", estimatedHours: 12, featureLink: "/data-discovery", featureName: "Data Discovery" },
        ],
      },
      {
        id: "nist-ai-planning",
        phase: "planning",
        title: "Governance Framework",
        description: "Establish AI governance structure per GOVERN function",
        status: "not_started",
        steps: [
          { id: "nist-p1", title: "AI governance charter", description: "Create AI governance charter with roles and responsibilities", estimatedHours: 10, featureLink: "/policies", featureName: "Policy Management" },
          { id: "nist-p2", title: "AI policies development", description: "Develop comprehensive AI policies and procedures", estimatedHours: 16, featureLink: "/playbooks?category=AI%20Governance", featureName: "Playbooks" },
          { id: "nist-p3", title: "Risk culture program", description: "Design AI ethics training and awareness program", estimatedHours: 8, featureLink: "/training", featureName: "Training Center" },
          { id: "nist-p4", title: "Third-party AI management", description: "Establish vendor AI risk management procedures", estimatedHours: 10, featureLink: "/vendor-management", featureName: "Vendor Management" },
        ],
      },
      {
        id: "nist-ai-implementation",
        phase: "implementation",
        title: "Measurement Implementation",
        description: "Implement measurement and monitoring per MEASURE function",
        status: "not_started",
        steps: [
          { id: "nist-i1", title: "Performance metrics", description: "Define and implement AI performance measurement", estimatedHours: 14, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "nist-i2", title: "Bias detection", description: "Deploy bias detection and fairness testing", estimatedHours: 16, featureLink: "/controls-library?framework=NIST%20AI%20RMF", featureName: "Controls Library" },
          { id: "nist-i3", title: "Explainability implementation", description: "Implement model explainability tools", estimatedHours: 12, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "nist-i4", title: "Continuous monitoring", description: "Deploy production monitoring for AI systems", estimatedHours: 14, featureLink: "/runtime-monitoring", featureName: "Runtime Monitoring" },
        ],
      },
      {
        id: "nist-ai-testing",
        phase: "testing",
        title: "Risk Management",
        description: "Implement risk treatment per MANAGE function",
        status: "not_started",
        steps: [
          { id: "nist-t1", title: "Risk prioritization", description: "Prioritize AI risks by severity and likelihood", estimatedHours: 10, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
          { id: "nist-t2", title: "Treatment planning", description: "Develop risk treatment plans for prioritized risks", estimatedHours: 14, featureLink: "/audit-findings", featureName: "Audit Findings" },
          { id: "nist-t3", title: "Incident response", description: "Establish AI-specific incident response procedures", estimatedHours: 12, featureLink: "/incident-response", featureName: "Incident Response" },
        ],
      },
      {
        id: "nist-ai-audit",
        phase: "audit",
        title: "Program Maturity",
        description: "Assess and improve AI RMF program maturity",
        status: "not_started",
        steps: [
          { id: "nist-au1", title: "Program assessment", description: "Conduct AI RMF implementation assessment", estimatedHours: 16, featureLink: "/maturity-assessment", featureName: "Maturity Assessment" },
          { id: "nist-au2", title: "Improvement planning", description: "Develop continuous improvement roadmap", estimatedHours: 10, featureLink: "/playbooks", featureName: "Playbooks" },
          { id: "nist-au3", title: "Stakeholder reporting", description: "Establish AI risk reporting to leadership", estimatedHours: 8, featureLink: "/evidence-library", featureName: "Evidence Library" },
        ],
      },
    ],
  },
  {
    id: "iso-42001",
    name: "ISO/IEC 42001 Certification",
    shortName: "ISO 42001",
    description: "Achieve ISO/IEC 42001:2023 certification for AI Management Systems. First international AI management standard for responsible AI.",
    icon: Award,
    color: "text-cyan-600",
    bgColor: "bg-cyan-500/10",
    estimatedWeeks: 18,
    difficulty: "Advanced",
    businessTypes: ["Exchange", "DeFi", "Custodian", "Stablecoin", "NFT"],
    completedMilestones: 0,
    milestones: [
      {
        id: "iso42-assessment",
        phase: "assessment",
        title: "Gap Analysis",
        description: "Assess current state against ISO 42001 requirements",
        status: "not_started",
        steps: [
          { id: "iso42-a1", title: "Context analysis", description: "Analyze organizational and stakeholder context", estimatedHours: 12, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "iso42-a2", title: "AIMS scope definition", description: "Define AI Management System scope and boundaries", estimatedHours: 8, featureLink: "/policies", featureName: "Policy Management" },
          { id: "iso42-a3", title: "Gap assessment", description: "Assess gaps against ISO 42001 clauses and Annex A", estimatedHours: 16, featureLink: "/controls-library?framework=ISO%2FIEC%2042001", featureName: "Controls Library" },
          { id: "iso42-a4", title: "Risk assessment", description: "Conduct AI system risk and impact assessments", estimatedHours: 14, featureLink: "/rcsa", featureName: "RCSA Dashboard" },
        ],
      },
      {
        id: "iso42-planning",
        phase: "planning",
        title: "AIMS Design",
        description: "Design AI Management System aligned with ISO 42001",
        status: "not_started",
        steps: [
          { id: "iso42-p1", title: "Leadership commitment", description: "Obtain executive sponsorship and commitment", estimatedHours: 6, featureLink: "/policies", featureName: "Policy Management" },
          { id: "iso42-p2", title: "AI policy establishment", description: "Develop AI policy aligned with organizational values", estimatedHours: 12, featureLink: "/playbooks?category=AI%20Governance", featureName: "Playbooks" },
          { id: "iso42-p3", title: "Objectives and planning", description: "Establish measurable AI objectives and plans", estimatedHours: 10, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "iso42-p4", title: "Resource planning", description: "Plan competence, awareness, and communication", estimatedHours: 8, featureLink: "/training", featureName: "Training Center" },
        ],
      },
      {
        id: "iso42-implementation",
        phase: "implementation",
        title: "Control Implementation",
        description: "Implement ISO 42001 controls and operational processes",
        status: "not_started",
        steps: [
          { id: "iso42-i1", title: "Documented information", description: "Establish document control and information management", estimatedHours: 14, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "iso42-i2", title: "AI lifecycle management", description: "Implement AI system lifecycle processes", estimatedHours: 18, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "iso42-i3", title: "Data management", description: "Implement AI data governance and quality controls", estimatedHours: 16, featureLink: "/data-discovery", featureName: "Data Discovery" },
          { id: "iso42-i4", title: "Third-party management", description: "Establish AI supply chain and vendor controls", estimatedHours: 12, featureLink: "/vendor-management", featureName: "Vendor Management" },
        ],
      },
      {
        id: "iso42-testing",
        phase: "testing",
        title: "Internal Audit",
        description: "Conduct internal audits and management reviews",
        status: "not_started",
        steps: [
          { id: "iso42-t1", title: "Performance measurement", description: "Implement AIMS performance monitoring", estimatedHours: 12, featureLink: "/ai-governance", featureName: "AI Governance" },
          { id: "iso42-t2", title: "Internal audit program", description: "Conduct internal audits of AIMS", estimatedHours: 20, featureLink: "/audit-findings", featureName: "Audit Findings" },
          { id: "iso42-t3", title: "Management review", description: "Conduct management review of AIMS effectiveness", estimatedHours: 8 },
          { id: "iso42-t4", title: "Nonconformity handling", description: "Address nonconformities and implement corrective actions", estimatedHours: 14, featureLink: "/incidents", featureName: "Incidents" },
        ],
      },
      {
        id: "iso42-audit",
        phase: "audit",
        title: "Certification Audit",
        description: "Complete ISO 42001 certification audit process",
        status: "not_started",
        steps: [
          { id: "iso42-au1", title: "Certification body selection", description: "Select accredited certification body", estimatedHours: 8, featureLink: "/auditor-workspace", featureName: "Auditor Workspace" },
          { id: "iso42-au2", title: "Stage 1 audit", description: "Complete documentation review audit", estimatedHours: 16 },
          { id: "iso42-au3", title: "Stage 2 audit", description: "Complete implementation effectiveness audit", estimatedHours: 32, featureLink: "/evidence-library", featureName: "Evidence Library" },
          { id: "iso42-au4", title: "Certification decision", description: "Address findings and obtain certification", estimatedHours: 12 },
        ],
      },
    ],
  },
];

export default function ReadinessPaths() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedPath, setSelectedPath] = useState<CompliancePath | null>(null);
  const [businessTypeFilter, setBusinessTypeFilter] = useState<BusinessType | "all">("all");
  const [pathProgress, setPathProgress] = useState<Record<string, { completedMilestones: number; milestoneStatus: Record<string, PhaseStatus> }>>({});

  const filteredPaths = useMemo(() => {
    let filtered = compliancePaths;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.shortName.toLowerCase().includes(query)
      );
    }
    
    if (businessTypeFilter !== "all") {
      filtered = filtered.filter((p) => p.businessTypes.includes(businessTypeFilter));
    }
    
    return filtered;
  }, [searchQuery, businessTypeFilter]);

  const getPathProgress = (pathId: string) => {
    const progress = pathProgress[pathId];
    if (!progress) {
      return { completed: 0, total: compliancePaths.find(p => p.id === pathId)?.milestones.length || 0, percentage: 0 };
    }
    const path = compliancePaths.find(p => p.id === pathId);
    const total = path?.milestones.length || 0;
    return {
      completed: progress.completedMilestones,
      total,
      percentage: total > 0 ? Math.round((progress.completedMilestones / total) * 100) : 0,
    };
  };

  const getMilestoneStatus = (pathId: string, milestoneId: string): PhaseStatus => {
    return pathProgress[pathId]?.milestoneStatus?.[milestoneId] || "not_started";
  };

  const handleStartPath = (path: CompliancePath) => {
    setPathProgress((prev) => ({
      ...prev,
      [path.id]: {
        completedMilestones: 0,
        milestoneStatus: {
          [path.milestones[0].id]: "in_progress",
        },
      },
    }));
    setSelectedPath(path);
    setActiveTab("detail");
    toast({
      title: "Path Started",
      description: `You've started the ${path.name} compliance journey.`,
    });
  };

  const handleCompleteMilestone = (pathId: string, milestoneId: string, milestoneIndex: number) => {
    const path = compliancePaths.find(p => p.id === pathId);
    if (!path) return;

    setPathProgress((prev) => {
      const current = prev[pathId] || { completedMilestones: 0, milestoneStatus: {} };
      const newStatus = { ...current.milestoneStatus, [milestoneId]: "completed" as PhaseStatus };
      
      if (milestoneIndex < path.milestones.length - 1) {
        newStatus[path.milestones[milestoneIndex + 1].id] = "in_progress";
      }
      
      return {
        ...prev,
        [pathId]: {
          completedMilestones: current.completedMilestones + 1,
          milestoneStatus: newStatus,
        },
      };
    });

    toast({
      title: "Milestone Completed",
      description: "Great progress! Moving to the next phase.",
    });
  };

  const getTotalHours = (path: CompliancePath) => {
    return path.milestones.reduce((total, milestone) => {
      return total + milestone.steps.reduce((stepTotal, step) => stepTotal + step.estimatedHours, 0);
    }, 0);
  };

  const phases = ["assessment", "planning", "implementation", "testing", "audit", "maintenance"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold" data-testid="text-page-title">Readiness Paths</h1>
          <p className="text-muted-foreground mt-1">
            Step-by-step compliance journeys to get your blockchain business audit-ready
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card data-testid="card-total-frameworks">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Available Frameworks</p>
                <p className="text-2xl font-bold" data-testid="text-framework-count">{compliancePaths.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-paths-started">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Play className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Paths Started</p>
                <p className="text-2xl font-bold" data-testid="text-started-count">
                  {Object.keys(pathProgress).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-milestones-completed">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Milestones Completed</p>
                <p className="text-2xl font-bold" data-testid="text-milestones-count">
                  {Object.values(pathProgress).reduce((sum, p) => sum + p.completedMilestones, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-total-hours">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <Clock className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Est. Total Hours</p>
                <p className="text-2xl font-bold" data-testid="text-total-hours">
                  {compliancePaths.reduce((sum, p) => sum + getTotalHours(p), 0)}h
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2" data-testid="tabs-readiness">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <Target className="h-4 w-4 mr-2" />
            Framework Overview
          </TabsTrigger>
          <TabsTrigger value="detail" data-testid="tab-detail" disabled={!selectedPath}>
            <ClipboardList className="h-4 w-4 mr-2" />
            {selectedPath ? selectedPath.shortName : "Select a Path"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search frameworks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-frameworks"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={businessTypeFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setBusinessTypeFilter("all")}
                data-testid="filter-all"
              >
                All
              </Button>
              {(Object.keys(businessTypeConfig) as BusinessType[]).map((type) => {
                const config = businessTypeConfig[type];
                const TypeIcon = config.icon;
                return (
                  <Button
                    key={type}
                    variant={businessTypeFilter === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setBusinessTypeFilter(type)}
                    data-testid={`filter-${type.toLowerCase()}`}
                  >
                    <TypeIcon className="h-3 w-3 mr-1" />
                    {type}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredPaths.map((path) => {
              const PathIcon = path.icon;
              const progress = getPathProgress(path.id);
              const isStarted = pathProgress[path.id] !== undefined;

              return (
                <Card key={path.id} className="flex flex-col" data-testid={`card-readiness-${path.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className={`p-3 rounded-lg ${path.bgColor}`}>
                        <PathIcon className={`h-6 w-6 ${path.color}`} />
                      </div>
                      <Badge variant="outline" className={difficultyConfig[path.difficulty].color}>
                        {path.difficulty}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg mt-3">{path.name}</CardTitle>
                    <CardDescription className="line-clamp-2">{path.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-end space-y-4">
                    <div className="flex flex-wrap gap-1">
                      {path.businessTypes.map((type) => {
                        const config = businessTypeConfig[type];
                        const TypeIcon = config.icon;
                        return (
                          <Badge key={type} variant="secondary" className="text-xs">
                            <TypeIcon className="h-3 w-3 mr-1" />
                            {type}
                          </Badge>
                        );
                      })}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {path.estimatedWeeks} weeks
                        </span>
                        <span className="text-muted-foreground">
                          {getTotalHours(path)}h total
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{path.milestones.length} milestones</span>
                        {isStarted && (
                          <span className="font-medium">{progress.percentage}% complete</span>
                        )}
                      </div>
                      {isStarted && (
                        <Progress value={progress.percentage} className="h-2" data-testid={`progress-path-${path.id}`} />
                      )}
                    </div>

                    <Button
                      variant={isStarted ? "outline" : "default"}
                      className="w-full"
                      onClick={() => isStarted ? (setSelectedPath(path), setActiveTab("detail")) : handleStartPath(path)}
                      data-testid={`button-${isStarted ? "view" : "start"}-path-${path.id}`}
                    >
                      {isStarted ? "Continue Path" : "Start Path"}
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="detail" className="space-y-4">
          {selectedPath && (
            <>
              <Card data-testid="card-path-detail-header">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                      <div className={`p-4 rounded-lg ${selectedPath.bgColor}`}>
                        <selectedPath.icon className={`h-8 w-8 ${selectedPath.color}`} />
                      </div>
                      <div>
                        <CardTitle className="text-2xl">{selectedPath.name}</CardTitle>
                        <CardDescription className="mt-1">{selectedPath.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge variant="outline" className={difficultyConfig[selectedPath.difficulty].color}>
                        {selectedPath.difficulty}
                      </Badge>
                      <p className="text-sm text-muted-foreground">{selectedPath.estimatedWeeks} weeks estimated</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {selectedPath.businessTypes.map((type) => {
                      const config = businessTypeConfig[type];
                      const TypeIcon = config.icon;
                      return (
                        <Badge key={type} variant="secondary">
                          <TypeIcon className="h-3 w-3 mr-1" />
                          {type}
                        </Badge>
                      );
                    })}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Overall Progress</span>
                      <span className="font-medium">{getPathProgress(selectedPath.id).percentage}%</span>
                    </div>
                    <Progress value={getPathProgress(selectedPath.id).percentage} className="h-3" data-testid="progress-path-detail" />
                  </div>

                  <div className="flex items-center justify-between mt-6 gap-2 overflow-x-auto pb-2">
                    {phases.slice(0, -1).map((phase, index) => {
                      const config = phaseConfig[phase];
                      const PhaseIcon = config.icon;
                      const milestone = selectedPath.milestones.find(m => m.phase === phase);
                      const status = milestone ? getMilestoneStatus(selectedPath.id, milestone.id) : "not_started";
                      
                      return (
                        <div key={phase} className="flex items-center">
                          <div className={`flex flex-col items-center ${status === "completed" ? "text-green-500" : status === "in_progress" ? config.color : "text-muted-foreground"}`}>
                            <div className={`p-2 rounded-full border-2 ${status === "completed" ? "border-green-500 bg-green-500/10" : status === "in_progress" ? "border-current bg-current/10" : "border-muted"}`}>
                              {status === "completed" ? <CheckCircle className="h-4 w-4" /> : <PhaseIcon className="h-4 w-4" />}
                            </div>
                            <span className="text-xs mt-1 whitespace-nowrap">{config.label}</span>
                          </div>
                          {index < phases.length - 2 && (
                            <ArrowRight className={`h-4 w-4 mx-2 ${status === "completed" ? "text-green-500" : "text-muted-foreground"}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-milestones">
                <CardHeader>
                  <CardTitle>Milestones & Steps</CardTitle>
                  <CardDescription>Complete each phase to progress through your compliance journey</CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full" data-testid="accordion-milestones">
                    {selectedPath.milestones.map((milestone, milestoneIndex) => {
                      const status = getMilestoneStatus(selectedPath.id, milestone.id);
                      const config = phaseConfig[milestone.phase];
                      const PhaseIcon = config.icon;
                      const totalHours = milestone.steps.reduce((sum, s) => sum + s.estimatedHours, 0);

                      return (
                        <AccordionItem key={milestone.id} value={milestone.id} data-testid={`accordion-item-${milestone.id}`}>
                          <AccordionTrigger className="hover:no-underline" data-testid={`accordion-trigger-${milestone.id}`}>
                            <div className="flex items-center gap-3 flex-1">
                              <div className={`p-2 rounded-lg ${status === "completed" ? "bg-green-500/10" : status === "in_progress" ? "bg-blue-500/10" : "bg-muted"}`}>
                                {status === "completed" ? (
                                  <CheckCircle className="h-5 w-5 text-green-500" />
                                ) : (
                                  <PhaseIcon className={`h-5 w-5 ${status === "in_progress" ? config.color : "text-muted-foreground"}`} />
                                )}
                              </div>
                              <div className="flex-1 text-left">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{milestone.title}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {config.label}
                                  </Badge>
                                  {status === "in_progress" && (
                                    <Badge className="bg-blue-500 text-xs">In Progress</Badge>
                                  )}
                                  {status === "completed" && (
                                    <Badge className="bg-green-500 text-xs">Completed</Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground">{milestone.description}</p>
                              </div>
                              <div className="text-right text-sm text-muted-foreground">
                                <div>{milestone.steps.length} steps</div>
                                <div>{totalHours}h</div>
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-3 pl-12">
                              {milestone.steps.map((step, stepIndex) => (
                                <div key={step.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50" data-testid={`step-${step.id}`}>
                                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-background border text-xs font-medium">
                                    {stepIndex + 1}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <p className="font-medium text-sm">{step.title}</p>
                                        <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Badge variant="outline" className="text-xs whitespace-nowrap">
                                          <Clock className="h-3 w-3 mr-1" />
                                          {step.estimatedHours}h
                                        </Badge>
                                        {step.featureLink && (
                                          <Button variant="ghost" size="sm" asChild data-testid={`link-feature-${step.id}`}>
                                            <Link href={step.featureLink}>
                                              {step.featureName}
                                              <ExternalLink className="h-3 w-3 ml-1" />
                                            </Link>
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                              {status === "in_progress" && (
                                <div className="pt-2">
                                  <Button
                                    onClick={() => handleCompleteMilestone(selectedPath.id, milestone.id, milestoneIndex)}
                                    data-testid={`button-complete-${milestone.id}`}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Mark Milestone Complete
                                  </Button>
                                </div>
                              )}
                              {status === "not_started" && milestoneIndex === 0 && !pathProgress[selectedPath.id] && (
                                <div className="pt-2">
                                  <Button
                                    onClick={() => handleStartPath(selectedPath)}
                                    data-testid={`button-start-milestone-${milestone.id}`}
                                  >
                                    <Play className="h-4 w-4 mr-2" />
                                    Start This Path
                                  </Button>
                                </div>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setActiveTab("overview")} data-testid="button-back-overview">
                  Back to Overview
                </Button>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
