import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Play,
  ArrowRight,
  Loader2,
  FileText,
  Scale,
  Zap,
  RefreshCw,
  Target,
  Layers,
  Lock,
  Globe,
  AlertCircle,
  Lightbulb,
  Settings,
  ArrowLeft,
  Calendar,
} from "lucide-react";

type Phase = "selection" | "analysis" | "resolution";
type Severity = "critical" | "high" | "medium";

interface Regulation {
  id: string;
  name: string;
  shortName: string;
  jurisdiction: string;
  selected: boolean;
  icon: typeof Globe;
}

interface Collision {
  id: string;
  regulation1: string;
  regulation2: string;
  conflictTitle: string;
  conflictDescription: string;
  severity: Severity;
  category: string;
  technicalImpact: string;
}

interface ResolutionStrategy {
  id: string;
  collisionId: string;
  name: string;
  description: string;
  technicalApproach: string;
  controls: string[];
  implementationSteps: string[];
  applied: boolean;
}

interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  phase: Phase;
}

const initialRegulations: Regulation[] = [
  {
    id: "gdpr",
    name: "General Data Protection Regulation",
    shortName: "GDPR",
    jurisdiction: "European Union",
    selected: false,
    icon: Globe,
  },
  {
    id: "ccpa",
    name: "California Consumer Privacy Act",
    shortName: "CCPA",
    jurisdiction: "California, USA",
    selected: false,
    icon: Globe,
  },
  {
    id: "lgpd",
    name: "Lei Geral de Proteção de Dados",
    shortName: "LGPD",
    jurisdiction: "Brazil",
    selected: false,
    icon: Globe,
  },
  {
    id: "hipaa",
    name: "Health Insurance Portability and Accountability Act",
    shortName: "HIPAA",
    jurisdiction: "United States",
    selected: false,
    icon: Shield,
  },
  {
    id: "mica",
    name: "Markets in Crypto-Assets Regulation",
    shortName: "MiCA",
    jurisdiction: "European Union",
    selected: false,
    icon: Scale,
  },
  {
    id: "dora",
    name: "Digital Operational Resilience Act",
    shortName: "DORA",
    jurisdiction: "European Union",
    selected: false,
    icon: Lock,
  },
  {
    id: "ndpa",
    name: "Nigeria Data Protection Act",
    shortName: "NDPA",
    jurisdiction: "Nigeria",
    selected: false,
    icon: Globe,
  },
  {
    id: "popia",
    name: "Protection of Personal Information Act",
    shortName: "POPIA",
    jurisdiction: "South Africa",
    selected: false,
    icon: Globe,
  },
  {
    id: "ke-dpa",
    name: "Kenya Data Protection Act",
    shortName: "KE-DPA",
    jurisdiction: "Kenya",
    selected: false,
    icon: Globe,
  },
  {
    id: "gh-dpa",
    name: "Ghana Data Protection Act",
    shortName: "GH-DPA",
    jurisdiction: "Ghana",
    selected: false,
    icon: Globe,
  },
];

const collisionDatabase: Collision[] = [
  {
    id: "col-1",
    regulation1: "GDPR",
    regulation2: "Blockchain",
    conflictTitle: "GDPR Right to Erasure vs Blockchain Immutability",
    conflictDescription:
      "GDPR Article 17 grants data subjects the right to erasure ('right to be forgotten'), which conflicts with the immutable nature of blockchain records where data cannot be deleted.",
    severity: "critical",
    category: "Data Deletion",
    technicalImpact: "On-chain personal data cannot be modified or deleted once recorded",
  },
  {
    id: "col-2",
    regulation1: "GDPR",
    regulation2: "MiCA",
    conflictTitle: "Data Minimization vs Transaction Transparency",
    conflictDescription:
      "GDPR requires data minimization while MiCA mandates transaction record-keeping for regulatory oversight, creating tension between privacy and transparency requirements.",
    severity: "high",
    category: "Data Retention",
    technicalImpact: "Must balance minimal data collection with regulatory audit trails",
  },
  {
    id: "col-3",
    regulation1: "CCPA",
    regulation2: "HIPAA",
    conflictTitle: "Consumer Opt-Out vs Healthcare Data Requirements",
    conflictDescription:
      "CCPA's opt-out rights may conflict with HIPAA's mandatory retention requirements for protected health information in healthcare-related blockchain applications.",
    severity: "high",
    category: "Consent Management",
    technicalImpact: "Healthcare data opt-out requests require special handling procedures",
  },
  {
    id: "col-4",
    regulation1: "LGPD",
    regulation2: "DORA",
    conflictTitle: "Data Localization vs Operational Resilience",
    conflictDescription:
      "LGPD's data localization requirements for Brazilian citizen data may conflict with DORA's distributed resilience requirements that benefit from geographic distribution.",
    severity: "medium",
    category: "Data Residency",
    technicalImpact:
      "Distributed ledger nodes must respect data sovereignty while maintaining resilience",
  },
  {
    id: "col-5",
    regulation1: "GDPR",
    regulation2: "CCPA",
    conflictTitle: "Consent Granularity Differences",
    conflictDescription:
      "GDPR requires explicit opt-in consent with granular purposes, while CCPA uses an opt-out model. Implementing both simultaneously creates consent management complexity.",
    severity: "medium",
    category: "Consent Framework",
    technicalImpact: "Consent mechanisms must support both opt-in and opt-out paradigms",
  },
  {
    id: "col-6",
    regulation1: "MiCA",
    regulation2: "DORA",
    conflictTitle: "Crypto Wallet Attribution vs Pseudonymity",
    conflictDescription:
      "MiCA requires wallet address attribution to real identities for AML compliance, while maintaining operational security under DORA requires limiting identity exposure.",
    severity: "high",
    category: "Identity Management",
    technicalImpact: "Balance between KYC requirements and operational security",
  },
  {
    id: "col-7",
    regulation1: "HIPAA",
    regulation2: "Blockchain",
    conflictTitle: "PHI Access Controls vs Decentralized Verification",
    conflictDescription:
      "HIPAA requires strict access controls for Protected Health Information, conflicting with blockchain's transparent verification model.",
    severity: "critical",
    category: "Access Control",
    technicalImpact: "Healthcare data requires encryption and access gating on-chain",
  },
  {
    id: "col-8",
    regulation1: "LGPD",
    regulation2: "GDPR",
    conflictTitle: "DPO Requirements Variance",
    conflictDescription:
      "Different thresholds and requirements for Data Protection Officer appointments between LGPD and GDPR may create compliance gaps.",
    severity: "medium",
    category: "Governance",
    technicalImpact: "Multiple DPO appointments may be required for full compliance",
  },
  {
    id: "col-9",
    regulation1: "GH-DPA",
    regulation2: "GDPR",
    conflictTitle: "Cross-Border Transfer Adequacy Gaps",
    conflictDescription:
      "Ghana DPA 2012 restricts cross-border transfers to countries with adequate data protection, but its adequacy assessment criteria differ from GDPR's — creating dual compliance obligations for organizations transferring data between Ghana and the EU.",
    severity: "high",
    category: "Data Residency",
    technicalImpact:
      "Must maintain separate adequacy assessments under both frameworks for the same data flows",
  },
  {
    id: "col-10",
    regulation1: "GH-DPA",
    regulation2: "NDPA",
    conflictTitle: "West Africa Consent Standard Divergence",
    conflictDescription:
      "Ghana DPA 2012 and Nigeria NDPA 2023 have different consent requirements — NDPA mandates explicit consent with specific granularity while DPA 2012 uses broader consent categories, creating compliance gaps for platforms operating in both West African markets.",
    severity: "medium",
    category: "Consent Framework",
    technicalImpact:
      "Consent mechanisms must support both consent standards simultaneously for West African operations",
  },
  {
    id: "col-11",
    regulation1: "GH-DPA",
    regulation2: "Blockchain",
    conflictTitle: "DPA 2012 Data Correction vs On-Chain Permanence",
    conflictDescription:
      "Ghana DPA 2012 Section 20 grants data subjects the right to correct inaccurate personal data, which conflicts with blockchain immutability where recorded data cannot be altered after confirmation.",
    severity: "critical",
    category: "Data Deletion",
    technicalImpact:
      "On-chain personal data linked to Ghanaian users requires off-chain correction mechanisms with on-chain references",
  },
];

const resolutionStrategies: ResolutionStrategy[] = [
  {
    id: "res-1",
    collisionId: "col-1",
    name: "Secure Key Vault Architecture",
    description: "Implement cryptographic key management to achieve effective data",
    technicalApproach:
      "Use advanced encryption for personal data before on-chain storage. Store keys in secure off-chain vault with access controls. When erasure is requested, apply proprietary deletion protocols.",
    controls: ["Salt Vault Management", "Key Rotation Policy", "Erasure Verification Audit"],
    implementationSteps: [
      "Deploy off-chain salt vault with access controls",
      "Implement hashing pipeline for all PII before chain storage",
      "Create erasure workflow that destroys corresponding salts",
      "Document erasure verification for regulatory proof",
    ],
    applied: false,
  },
  {
    id: "res-2",
    collisionId: "col-2",
    name: "Tiered Data Architecture",
    description: "Implement a multi-tier architecture separating transaction metadata (on-chain)",
    technicalApproach:
      "Store minimal transaction hashes on-chain. Maintain detailed records in compliant off-chain database. Use zero-knowledge proofs for verification without exposing data.",
    controls: ["Data Classification Matrix", "Linkability Controls", "Audit Trail Separation"],
    implementationSteps: [
      "Classify all data elements by regulatory requirements",
      "Design tiered storage with encryption at each level",
      "Implement ZK verification for compliance checks",
      "Configure retention policies per data tier",
    ],
    applied: false,
  },
  {
    id: "res-3",
    collisionId: "col-3",
    name: "Healthcare Consent Gateway",
    description: "Create a specialized consent management system",
    technicalApproach:
      "Implement consent gateway that distinguishes between marketing consent (CCPA applicable) and healthcare operations consent (HIPAA governed). Document legal basis for each data processing activity.",
    controls: [
      "Consent Type Classification",
      "Legal Basis Documentation",
      "Retention Override Logging",
    ],
    implementationSteps: [
      "Map all data processing activities to consent types",
      "Implement dual-track consent capture system",
      "Create audit trail for retention override decisions",
      "Deploy user-facing consent preference center",
    ],
    applied: false,
  },
  {
    id: "res-4",
    collisionId: "col-4",
    name: "Regional Node Architecture",
    description: "Deploy geographically distributed nodes",
    technicalApproach:
      "Brazilian citizen data stored on Brazil-hosted nodes. Encrypted references replicated for resilience. Failover uses encrypted backups with geographic access controls.",
    controls: [
      "Geographic Access Controls",
      "Encrypted Replication",
      "Sovereignty Compliance Audit",
    ],
    implementationSteps: [
      "Identify data residency requirements per jurisdiction",
      "Deploy regional node infrastructure",
      "Implement encryption-based replication",
      "Configure geographic routing policies",
    ],
    applied: false,
  },
  {
    id: "res-5",
    collisionId: "col-5",
    name: "Unified Consent Orchestrator",
    description: "Deploy a consent management platform",
    technicalApproach:
      "Implement consent abstraction layer that converts GDPR opt-in consents to CCPA-compatible format and vice versa. Apply most restrictive interpretation where overlap exists.",
    controls: [
      "Consent Normalization Rules",
      "Jurisdiction Detection",
      "Preference Synchronization",
    ],
    implementationSteps: [
      "Build consent abstraction layer with bi-directional mapping",
      "Implement jurisdiction detection for users",
      "Apply most restrictive consent interpretation",
      "Sync preferences across all data processing systems",
    ],
    applied: false,
  },
  {
    id: "res-6",
    collisionId: "col-6",
    name: "Selective Disclosure Protocol",
    description: "Implement zero-knowledge proof based identity verification",
    technicalApproach:
      "Use ZK-SNARKs to prove identity attributes (age, jurisdiction, accreditation) without revealing underlying identity. Store verified proofs with limited exposure.",
    controls: ["ZK Verification System", "Attribute Minimization", "Proof Expiration Policy"],
    implementationSteps: [
      "Deploy ZK proof generation infrastructure",
      "Define minimal attribute sets for each requirement",
      "Implement proof verification without identity storage",
      "Create proof refresh and expiration policies",
    ],
    applied: false,
  },
  {
    id: "res-7",
    collisionId: "col-7",
    name: "Healthcare Data Enclave",
    description: "Create isolated data enclaves for PHI with blockchain",
    technicalApproach:
      "Store PHI in HIPAA-compliant enclave. Record access permissions and audit trails on-chain. Use hash commitments to verify data integrity without exposure.",
    controls: ["Enclave Access Management", "On-chain Audit Hashes", "PHI Encryption Standards"],
    implementationSteps: [
      "Deploy HIPAA-compliant data enclave",
      "Implement access control smart contracts",
      "Create hash commitment system for integrity",
      "Configure audit logging",
    ],
    applied: false,
  },
  {
    id: "res-8",
    collisionId: "col-8",
    name: "Federated DPO Framework",
    description: "Establish a federated Data Protection Officer structure with",
    technicalApproach:
      "Appoint regional DPOs meeting local requirements with defined escalation paths. Implement unified reporting dashboard and coordinated incident response.",
    controls: ["Regional DPO Appointments", "Escalation Matrix", "Unified Reporting System"],
    implementationSteps: [
      "Assess DPO requirements per active jurisdiction",
      "Appoint regional DPOs with clear mandates",
      "Implement coordination and escalation protocols",
      "Deploy unified compliance dashboard",
    ],
    applied: false,
  },
  {
    id: "res-9",
    collisionId: "col-9",
    name: "Dual Adequacy Assessment Engine",
    description: "Implement parallel adequacy assessments for both Ghana DPA and GDPR",
    technicalApproach:
      "Create automated adequacy assessment engine that evaluates destination countries against both Ghana DPC and EU Commission criteria. Apply the most restrictive outcome as the governing standard.",
    controls: [
      "Dual Adequacy Registry",
      "Transfer Impact Assessment",
      "Standard Contractual Clauses",
    ],
    implementationSteps: [
      "Map all cross-border data flows involving Ghana and EU",
      "Build dual adequacy assessment criteria engine",
      "Implement automated transfer impact assessments",
      "Deploy SCCs meeting both DPA 2012 and GDPR requirements",
    ],
    applied: false,
  },
  {
    id: "res-10",
    collisionId: "col-10",
    name: "West Africa Consent Harmonization Layer",
    description: "Deploy unified consent framework covering Ghana and Nigeria standards",
    technicalApproach:
      "Implement consent abstraction layer that captures NDPA-level granular consent (the stricter standard) and maps it to DPA 2012 broader categories. Present jurisdiction-appropriate consent UIs while maintaining a single source of truth.",
    controls: ["Consent Granularity Mapping", "Jurisdiction-Aware UI", "Consent Audit Trail"],
    implementationSteps: [
      "Analyze consent requirement differences between DPA 2012 and NDPA",
      "Implement granular consent capture meeting NDPA standard",
      "Create DPA 2012 consent category rollup from granular records",
      "Deploy jurisdiction-detection for consent UI presentation",
    ],
    applied: false,
  },
  {
    id: "res-11",
    collisionId: "col-11",
    name: "Off-Chain Correction Registry",
    description: "Maintain off-chain correction registry linked to on-chain references",
    technicalApproach:
      "Store mutable personal data off-chain with correction capabilities. Record immutable hash references on-chain. When correction is requested, update off-chain data and record new hash commitment on-chain with correction metadata.",
    controls: ["Correction Request Workflow", "Hash Commitment Updates", "Correction Audit Trail"],
    implementationSteps: [
      "Separate mutable personal data from on-chain storage",
      "Implement correction request workflow per DPA 2012 Section 20",
      "Create hash re-commitment process for corrected data",
      "Deploy correction audit trail with blockchain anchoring",
    ],
    applied: false,
  },
];

export default function RegulatoryCollisionDemo() {
  const [currentPhase, setCurrentPhase] = useState<Phase>("selection");
  const [regulations, setRegulations] = useState<Regulation[]>(initialRegulations);
  const [detectedCollisions, setDetectedCollisions] = useState<Collision[]>([]);
  const [strategies, setStrategies] = useState<ResolutionStrategy[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const { toast } = useToast();

  const addLog = (message: string, phase: Phase) => {
    const entry: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toLocaleTimeString(),
      message,
      phase,
    };
    setLogs((prev) => [entry, ...prev]);
  };

  const selectedRegulations = regulations.filter((r) => r.selected);
  const selectedCount = selectedRegulations.length;

  const toggleRegulation = (id: string) => {
    setRegulations((prev) => prev.map((r) => (r.id === id ? { ...r, selected: !r.selected } : r)));
    const reg = regulations.find((r) => r.id === id);
    if (reg) {
      addLog(
        `${reg.shortName} ${reg.selected ? "removed from" : "added to"} analysis scope`,
        "selection",
      );
    }
  };

  const runCollisionAnalysis = async () => {
    if (selectedCount < 2) {
      toast({
        title: "Insufficient Selection",
        description: "Please select at least 2 regulations to analyze",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setCurrentPhase("analysis");
    addLog("Initiating regulatory collision detection analysis...", "analysis");

    const selectedShortNames = selectedRegulations.map((r) => r.shortName);
    addLog(`Analyzing: ${selectedShortNames.join(", ")}`, "analysis");

    for (let progress = 0; progress <= 20; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }
    addLog("Building regulatory requirement graph...", "analysis");

    for (let progress = 20; progress <= 40; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }
    addLog("Cross-referencing obligation matrices...", "analysis");

    for (let progress = 40; progress <= 60; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }
    addLog("Detecting potential conflicts...", "analysis");

    const relevantCollisions = collisionDatabase.filter((col) => {
      const reg1Match =
        selectedShortNames.includes(col.regulation1) || col.regulation1 === "Blockchain";
      const reg2Match =
        selectedShortNames.includes(col.regulation2) || col.regulation2 === "Blockchain";
      return reg1Match && reg2Match;
    });

    for (let progress = 60; progress <= 80; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }
    addLog("Assessing conflict severity levels...", "analysis");

    for (let progress = 80; progress <= 100; progress += 5) {
      await new Promise((r) => setTimeout(r, 100));
      setAnalysisProgress(progress);
    }

    setDetectedCollisions(relevantCollisions);

    const relevantStrategies = resolutionStrategies.filter((s) =>
      relevantCollisions.some((c) => c.id === s.collisionId),
    );
    setStrategies(relevantStrategies.map((s) => ({ ...s, applied: false })));

    const criticalCount = relevantCollisions.filter((c) => c.severity === "critical").length;
    const highCount = relevantCollisions.filter((c) => c.severity === "high").length;
    const mediumCount = relevantCollisions.filter((c) => c.severity === "medium").length;

    addLog(
      `Analysis complete: ${relevantCollisions.length} collisions detected (${criticalCount} critical, ${highCount} high, ${mediumCount} medium)`,
      "analysis",
    );

    setIsAnalyzing(false);

    toast({
      title: "Collision Analysis Complete",
      description: `Found${relevantCollisions.length}regulatory collisions requiring attention`,
    });
  };

  const proceedToResolution = () => {
    setCurrentPhase("resolution");
    addLog("Proceeding to resolution strategy selection...", "resolution");
    addLog(`${strategies.length} resolution strategies available`, "resolution");
  };

  const applyStrategy = async (strategyId: string) => {
    const strategy = strategies.find((s) => s.id === strategyId);
    if (!strategy) return;

    addLog(`Applying resolution strategy: ${strategy.name}`, "resolution");

    await new Promise((r) => setTimeout(r, 800));

    setStrategies((prev) => prev.map((s) => (s.id === strategyId ? { ...s, applied: true } : s)));

    addLog(`Strategy "${strategy.name}" applied successfully`, "resolution");

    toast({
      title: "Strategy Applied",
      description: `${strategy.name}has been added to your compliance`,
    });
  };

  const resetDemo = () => {
    setCurrentPhase("selection");
    setRegulations(initialRegulations);
    setDetectedCollisions([]);
    setStrategies([]);
    setIsAnalyzing(false);
    setAnalysisProgress(0);
    setLogs([]);
  };

  const getSeverityBadge = (severity: Severity) => {
    switch (severity) {
      case "critical":
        return (
          <Badge variant="destructive" data-testid="badge-severity-critical">
            {" "}
            <XCircle className="h-3 w-3 mr-1" /> Critical
          </Badge>
        );
      case "high":
        return (
          <Badge className="bg-orange-500 dark:bg-orange-600" data-testid="badge-severity-high">
            {" "}
            <AlertTriangle className="h-3 w-3 mr-1" /> High
          </Badge>
        );
      case "medium":
        return (
          <Badge
            className="bg-yellow-500 dark:bg-yellow-600 text-black dark:text-black"
            data-testid="badge-severity-medium"
          >
            {" "}
            <AlertCircle className="h-3 w-3 mr-1" /> Medium
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const phases = [
    { id: "selection", label: "Selection", icon: Target },
    { id: "analysis", label: "Analysis", icon: Zap },
    { id: "resolution", label: "Resolution", icon: CheckCircle2 },
  ];

  const criticalCount = detectedCollisions.filter((c) => c.severity === "critical").length;
  const highCount = detectedCollisions.filter((c) => c.severity === "high").length;
  const mediumCount = detectedCollisions.filter((c) => c.severity === "medium").length;
  const appliedCount = strategies.filter((s) => s.applied).length;

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <SampleDataBanner
        message="This demo uses sample data for illustration. No real data is created or stored."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="border-b bg-card">
        {" "}
        <div className="container mx-auto px-6 py-4">
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back-to-demos"
                asChild
                aria-label="Go back"
              >
                <Link href="/demos">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-semibold" data-testid="text-page-title">
                  {" "}
                  Regulatory Collision Detection
                </h1>{" "}
                <p className="text-muted-foreground">Interactive demo: Identify</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-3 flex-wrap">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <Shield className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
              <Button variant="outline" size="sm" onClick={resetDemo} data-testid="button-reset">
                {" "}
                <RefreshCw className="h-3 w-3 mr-1" /> Reset Demo
              </Button>{" "}
              <Button size="sm" data-testid="button-schedule-demo" asChild>
                <Link href="/request-demo">
                  {" "}
                  <Calendar className="h-4 w-4 mr-2" /> Schedule Demo
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="container mx-auto px-6 py-6">
        {" "}
        <Card className="mb-6">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex flex-wrap items-center justify-between gap-4">
              {" "}
              {phases.map((phase, index) => {
                const Icon = phase.icon;
                const isActive = currentPhase === phase.id;
                const isCompleted = phases.findIndex((p) => p.id === currentPhase) > index;

                return (
                  <div key={phase.id} className="flex items-center gap-2">
                    {" "}
                    {index > 0 && <ArrowRight className="h-4 w-4 text-muted-foreground mx-2" />}
                    <div
                      className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : isCompleted
                            ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                            : "bg-muted text-muted-foreground"
                      }`}
                      data-testid={`phase-${phase.id}`}
                    >
                      {" "}
                      {isCompleted ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                      <span className="font-medium">{phase.label}</span>{" "}
                    </div>{" "}
                  </div>
                );
              })}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2 space-y-6">
            {" "}
            {currentPhase === "selection" && (
              <>
                {" "}
                <Card data-testid="card-regulation-selector">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Layers className="h-5 w-5" /> Regulation Selector
                    </CardTitle>{" "}
                    <CardDescription>
                      Select the regulatory frameworks to analyze
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {" "}
                      {regulations.map((regulation) => {
                        const Icon = regulation.icon;
                        return (
                          <div
                            key={regulation.id}
                            className={`flex items-center gap-3 p-4 rounded-md border transition-colors ${
                              regulation.selected ? "bg-primary/5 border-primary" : "border-border"
                            }`}
                            data-testid={`regulation-${regulation.id}`}
                          >
                            {" "}
                            <Checkbox
                              id={regulation.id}
                              checked={regulation.selected}
                              onCheckedChange={() => toggleRegulation(regulation.id)}
                              data-testid={`checkbox-${regulation.id}`}
                            />{" "}
                            <div className="flex-1">
                              {" "}
                              <label
                                htmlFor={regulation.id}
                                className="font-medium cursor-pointer flex items-center gap-2"
                              >
                                {" "}
                                <Icon className="h-4 w-4 text-muted-foreground" />{" "}
                                {regulation.shortName}
                              </label>{" "}
                              <p className="text-xs text-muted-foreground mt-1">
                                {" "}
                                {regulation.jurisdiction}
                              </p>{" "}
                            </div>{" "}
                          </div>
                        );
                      })}
                    </div>{" "}
                    <div className="mt-6 flex items-center justify-between gap-4 flex-wrap">
                      {" "}
                      <p className="text-sm text-muted-foreground">
                        {" "}
                        {selectedCount} regulation{selectedCount !== 1 ? "s" : ""} selected
                      </p>{" "}
                      <Button
                        onClick={runCollisionAnalysis}
                        disabled={selectedCount < 2 || isAnalyzing}
                        data-testid="button-run-analysis"
                      >
                        {" "}
                        {isAnalyzing ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Play className="h-4 w-4 mr-2" />
                        )}
                        Run Collision Analysis
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </>
            )}
            {currentPhase === "analysis" && (
              <>
                {" "}
                {isAnalyzing && (
                  <Card data-testid="card-analysis-progress">
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle className="flex items-center gap-2">
                        {" "}
                        <Loader2 className="h-5 w-5 animate-spin" /> Analyzing Regulatory Collisions
                      </CardTitle>{" "}
                      <CardDescription>
                        {" "}
                        Cross-referencing {selectedCount} regulatory frameworks for conflicts...
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <Progress
                        value={analysisProgress}
                        className="h-3"
                        data-testid="progress-analysis"
                      />{" "}
                      <p className="text-sm text-muted-foreground mt-3">
                        {" "}
                        {analysisProgress}% complete
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
                {!isAnalyzing && detectedCollisions.length > 0 && (
                  <>
                    {" "}
                    <Card data-testid="card-collision-summary">
                      {" "}
                      <CardHeader>
                        {" "}
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                          {" "}
                          <div>
                            {" "}
                            <CardTitle className="flex items-center gap-2">
                              {" "}
                              <AlertTriangle className="h-5 w-5 text-orange-500" /> Collision Matrix
                              Results
                            </CardTitle>{" "}
                            <CardDescription>
                              {" "}
                              {detectedCollisions.length} regulatory collisions detected
                            </CardDescription>{" "}
                          </div>{" "}
                          <Button
                            onClick={proceedToResolution}
                            data-testid="button-proceed-resolution"
                          >
                            {" "}
                            Proceed to Resolution
                            <ArrowRight className="h-4 w-4 ml-2" />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </CardHeader>{" "}
                      <CardContent>
                        {" "}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                          {" "}
                          <div className="p-4 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900">
                            {" "}
                            <div className="flex items-center gap-2 mb-1">
                              {" "}
                              <XCircle className="h-4 w-4 text-red-600" />{" "}
                              <span className="text-sm font-medium text-red-700 dark:text-red-400">
                                Critical
                              </span>{" "}
                            </div>{" "}
                            <p
                              className="text-2xl font-bold text-red-600"
                              data-testid="count-critical"
                            >
                              {" "}
                              {criticalCount}
                            </p>{" "}
                          </div>{" "}
                          <div className="p-4 rounded-md bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900">
                            {" "}
                            <div className="flex items-center gap-2 mb-1">
                              {" "}
                              <AlertTriangle className="h-4 w-4 text-orange-600" />{" "}
                              <span className="text-sm font-medium text-orange-700 dark:text-orange-400">
                                High
                              </span>{" "}
                            </div>{" "}
                            <p
                              className="text-2xl font-bold text-orange-600"
                              data-testid="count-high"
                            >
                              {" "}
                              {highCount}
                            </p>{" "}
                          </div>{" "}
                          <div className="p-4 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-900">
                            {" "}
                            <div className="flex items-center gap-2 mb-1">
                              {" "}
                              <AlertCircle className="h-4 w-4 text-yellow-600" />{" "}
                              <span className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                                Medium
                              </span>{" "}
                            </div>{" "}
                            <p
                              className="text-2xl font-bold text-yellow-600"
                              data-testid="count-medium"
                            >
                              {" "}
                              {mediumCount}
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </CardContent>{" "}
                    </Card>{" "}
                    <div className="space-y-4">
                      {" "}
                      {detectedCollisions.map((collision) => (
                        <Card key={collision.id} data-testid={`card-collision-${collision.id}`}>
                          {" "}
                          <CardHeader className="pb-3">
                            {" "}
                            <div className="flex items-start justify-between gap-4 flex-wrap">
                              {" "}
                              <div className="flex-1">
                                {" "}
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  {" "}
                                  <Badge variant="outline">{collision.regulation1}</Badge>{" "}
                                  <span className="text-muted-foreground">vs</span>{" "}
                                  <Badge variant="outline">{collision.regulation2}</Badge>{" "}
                                  {getSeverityBadge(collision.severity)}
                                </div>{" "}
                                <CardTitle className="text-lg">
                                  {collision.conflictTitle}
                                </CardTitle>{" "}
                              </div>{" "}
                            </div>{" "}
                          </CardHeader>{" "}
                          <CardContent>
                            {" "}
                            <p className="text-sm text-muted-foreground mb-4">
                              {" "}
                              {collision.conflictDescription}
                            </p>{" "}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {" "}
                              <div className="p-3 rounded-md bg-muted/50">
                                {" "}
                                <p className="text-xs font-medium text-muted-foreground mb-1">
                                  Category
                                </p>{" "}
                                <p className="text-sm font-medium">{collision.category}</p>{" "}
                              </div>{" "}
                              <div className="p-3 rounded-md bg-muted/50">
                                {" "}
                                <p className="text-xs font-medium text-muted-foreground mb-1">
                                  Technical Impact
                                </p>{" "}
                                <p className="text-sm">{collision.technicalImpact}</p>{" "}
                              </div>{" "}
                            </div>{" "}
                          </CardContent>{" "}
                        </Card>
                      ))}
                    </div>{" "}
                  </>
                )}
                {!isAnalyzing && detectedCollisions.length === 0 && (
                  <Card>
                    {" "}
                    <CardContent className="py-12 text-center">
                      {" "}
                      <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />{" "}
                      <h3 className="text-lg font-semibold mb-2">No Collisions Detected</h3>{" "}
                      <p className="text-muted-foreground">
                        The selected regulations do not have
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
              </>
            )}
            {currentPhase === "resolution" && (
              <>
                {" "}
                <Card data-testid="card-resolution-summary">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Settings className="h-5 w-5" /> Resolution Strategies
                    </CardTitle>{" "}
                    <CardDescription>
                      {" "}
                      {appliedCount} of {strategies.length} strategies applied to address regulatory
                      collisions
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <Progress
                      value={strategies.length > 0 ? (appliedCount / strategies.length) * 100 : 0}
                      className="h-2"
                      data-testid="progress-resolution"
                    />{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <div className="space-y-4">
                  {" "}
                  {strategies.map((strategy) => {
                    const collision = detectedCollisions.find((c) => c.id === strategy.collisionId);
                    return (
                      <Card
                        key={strategy.id}
                        className={strategy.applied ? "border-green-500 dark:border-green-600" : ""}
                        data-testid={`card-strategy-${strategy.id}`}
                      >
                        {" "}
                        <CardHeader className="pb-3">
                          {" "}
                          <div className="flex items-start justify-between gap-4 flex-wrap">
                            {" "}
                            <div className="flex-1">
                              {" "}
                              <div className="flex items-center gap-2 mb-2 flex-wrap">
                                {" "}
                                <Lightbulb className="h-4 w-4 text-yellow-500" />{" "}
                                <CardTitle className="text-lg">{strategy.name}</CardTitle>{" "}
                                {strategy.applied && (
                                  <Badge className="bg-green-600">
                                    {" "}
                                    <CheckCircle2 className="h-3 w-3 mr-1" /> Applied
                                  </Badge>
                                )}
                              </div>{" "}
                              {collision && (
                                <p className="text-xs text-muted-foreground">
                                  {" "}
                                  Resolves: {collision.conflictTitle}
                                </p>
                              )}
                            </div>{" "}
                            {!strategy.applied && (
                              <Button
                                size="sm"
                                onClick={() => applyStrategy(strategy.id)}
                                data-testid={`button-apply-${strategy.id}`}
                              >
                                {" "}
                                Apply Strategy
                              </Button>
                            )}
                          </div>{" "}
                        </CardHeader>{" "}
                        <CardContent>
                          {" "}
                          <p className="text-sm text-muted-foreground mb-4">
                            {" "}
                            {strategy.description}
                          </p>{" "}
                          <div className="space-y-4">
                            {" "}
                            <div className="p-3 rounded-md bg-muted/50">
                              {" "}
                              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                                {" "}
                                <Zap className="h-3 w-3" /> Technical Approach
                              </p>{" "}
                              <p className="text-sm">{strategy.technicalApproach}</p>{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                                {" "}
                                <Shield className="h-3 w-3" /> Required Controls
                              </p>{" "}
                              <div className="flex flex-wrap gap-2">
                                {" "}
                                {strategy.controls.map((control, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {" "}
                                    {control}
                                  </Badge>
                                ))}
                              </div>{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                                {" "}
                                <FileText className="h-3 w-3" /> Implementation Steps
                              </p>{" "}
                              <ol className="list-decimal list-inside space-y-1">
                                {" "}
                                {strategy.implementationSteps.map((step, idx) => (
                                  <li key={idx} className="text-sm text-muted-foreground">
                                    {" "}
                                    {step}
                                  </li>
                                ))}
                              </ol>{" "}
                            </div>{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>
                    );
                  })}
                </div>{" "}
                {appliedCount === strategies.length && strategies.length > 0 && (
                  <Card className="border-green-500 dark:border-green-600 bg-green-50 dark:bg-green-950/30">
                    {" "}
                    <CardContent className="py-6 text-center">
                      {" "}
                      <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />{" "}
                      <h3 className="text-lg font-semibold mb-2 text-green-700 dark:text-green-400">
                        {" "}
                        All Collisions Resolved
                      </h3>{" "}
                      <p className="text-muted-foreground">
                        {" "}
                        All {strategies.length} resolution strategies applied. Your compliance
                        program is now configured to handle
                      </p>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
              </>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            <Card data-testid="card-selected-regulations">
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <Target className="h-4 w-4" /> Selected Regulations
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                {selectedCount === 0 ? (
                  <p className="text-sm text-muted-foreground">No regulations selected</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {" "}
                    {selectedRegulations.map((reg) => (
                      <Badge
                        key={reg.id}
                        variant="default"
                        data-testid={`badge-selected-${reg.id}`}
                      >
                        {" "}
                        {reg.shortName}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>{" "}
            </Card>{" "}
            {detectedCollisions.length > 0 && (
              <Card data-testid="card-collision-matrix">
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-base flex items-center gap-2">
                    {" "}
                    <Layers className="h-4 w-4" /> Collision Matrix
                  </CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-2">
                    {" "}
                    {detectedCollisions.map((collision) => (
                      <div
                        key={collision.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-md bg-muted/50"
                        data-testid={`matrix-${collision.id}`}
                      >
                        {" "}
                        <div className="text-xs">
                          {" "}
                          <span className="font-medium">{collision.regulation1}</span>{" "}
                          <span className="text-muted-foreground mx-1">×</span>{" "}
                          <span className="font-medium">{collision.regulation2}</span>{" "}
                        </div>{" "}
                        {getSeverityBadge(collision.severity)}
                      </div>
                    ))}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
            <Card data-testid="card-activity-log">
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-base flex items-center gap-2">
                  {" "}
                  <FileText className="h-4 w-4" /> Activity Log
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="p-0">
                {" "}
                <ScrollArea className="h-64">
                  {" "}
                  {logs.length === 0 ? (
                    <p className="text-sm text-muted-foreground p-4">
                      {" "}
                      No activity yet. Select regulations to begin.
                    </p>
                  ) : (
                    <div className="space-y-1 p-4">
                      {" "}
                      {logs.map((log) => (
                        <div
                          key={log.id}
                          className="text-xs py-1.5 border-b border-border last:border-0"
                          data-testid={`log-${log.id}`}
                        >
                          {" "}
                          <span className="text-muted-foreground font-mono mr-2">
                            {" "}
                            [{log.timestamp}]
                          </span>{" "}
                          <span>{log.message}</span>{" "}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
