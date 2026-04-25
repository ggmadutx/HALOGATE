import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Building2,
  CheckCircle,
  Shield,
  FileText,
  Lock,
  Package,
  Award,
  ArrowRight,
  Loader2,
  XCircle,
  Terminal,
  Scale,
  Key,
  AlertTriangle,
  RefreshCw,
  Download,
  Clock,
  Hash,
  ArrowLeft,
  BarChart3,
  FileCheck,
  ShieldCheck,
  Landmark,
} from "lucide-react";

interface DemoStep {
  step: number;
  name: string;
  status: "pending" | "in_progress" | "completed" | "error";
  description: string;
  data?: any;
}

interface DemoState {
  sessionId: string | null;
  bankType: string | null;
  businessLine: string | null;
  currentStep: number;
  steps: DemoStep[];
  readinessScore: number | null;
  createdAt: string | null;
  updatedAt: string | null;
  evidenceHash: string | null;
  merkleRoot: string | null;
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Bank Profile Selection",
    status: "pending",
    description: "Select institution type and business line",
  },
  {
    step: 2,
    name: "Interpretive Letter Mapping",
    status: "pending",
    description: "Map activities to OCC Interpretive Letters",
  },
  {
    step: 3,
    name: "Custody Controls Assessment",
    status: "pending",
    description: "OCC Custody Handbook evaluation",
  },
  {
    step: 4,
    name: "Fiduciary Duty Evaluation",
    status: "pending",
    description: "12 CFR Part 9 compliance check",
  },
  {
    step: 5,
    name: "NIST 800-57 Key Management",
    status: "pending",
    description: "Key lifecycle assessment",
  },
  {
    step: 6,
    name: "Risk Assessment",
    status: "pending",
    description: "Safety & Soundness + Heightened Standards",
  },
  {
    step: 7,
    name: "OCC Submission Package",
    status: "pending",
    description: "Compile regulator-ready artifacts",
  },
  {
    step: 8,
    name: "Readiness Certificate",
    status: "pending",
    description: "Final readiness attestation",
  },
];

function generateHash(length: number = 64): string {
  const chars = "0123456789abcdef";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function generateSessionId(): string {
  return `occ-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
}

function CodeBlock({ data, title }: { data: any; title?: string }) {
  return (
    <div className="rounded-md bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 overflow-hidden">
      {" "}
      {title && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-800 bg-zinc-900/50">
          {" "}
          <Terminal className="h-3 w-3 text-emerald-400" />{" "}
          <span className="text-xs font-mono text-zinc-400">{title}</span>{" "}
        </div>
      )}
      <pre className="p-3 overflow-x-auto text-xs font-mono text-zinc-300 leading-relaxed max-h-64">
        {" "}
        {typeof data === "string" ? data : JSON.stringify(data, null, 2)}
      </pre>{" "}
    </div>
  );
}

function StepIndicator({
  step,
  currentStep,
  status,
}: {
  step: number;
  currentStep: number;
  status: DemoStep["status"];
}) {
  const isActive = step === currentStep;
  const isCompleted = status === "completed";
  const isError = status === "error";

  return (
    <div
      className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold transition-all ${
        isError
          ? "bg-red-500/20 text-red-400 ring-2 ring-red-500/50"
          : isCompleted
            ? "bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/50"
            : isActive
              ? "bg-primary/20 text-primary ring-2 ring-primary/50 animate-pulse"
              : "bg-zinc-800 text-zinc-500"
      }`}
    >
      {" "}
      {isError ? (
        <XCircle className="h-3 w-3" />
      ) : isCompleted ? (
        <CheckCircle className="h-3 w-3" />
      ) : status === "in_progress" ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : (
        step
      )}
    </div>
  );
}

function SessionInfo({
  sessionId,
  createdAt,
  updatedAt,
  evidenceHash,
  merkleRoot,
}: {
  sessionId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  evidenceHash: string | null;
  merkleRoot: string | null;
}) {
  if (!sessionId) return null;

  const formatDate = (date: string | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
  };

  return (
    <div className="p-3 bg-zinc-900/50 rounded-md border border-zinc-800 space-y-2">
      {" "}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {" "}
        <Hash className="h-3 w-3" /> <span>Session ID:</span>{" "}
        <code className="font-mono text-emerald-400">{sessionId}</code>{" "}
      </div>{" "}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {" "}
        <Clock className="h-3 w-3" /> <span>Started:</span>{" "}
        <span className="text-foreground">{formatDate(createdAt)}</span>{" "}
      </div>{" "}
      {updatedAt && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {" "}
          <Clock className="h-3 w-3" /> <span>Updated:</span>{" "}
          <span className="text-foreground">{formatDate(updatedAt)}</span>{" "}
        </div>
      )}
      {evidenceHash && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {" "}
          <Hash className="h-3 w-3" /> <span>Evidence Hash:</span>{" "}
          <code className="font-mono text-amber-400 truncate max-w-[200px]" title={evidenceHash}>
            {" "}
            {evidenceHash.substring(0, 16)}...
          </code>{" "}
        </div>
      )}
      {merkleRoot && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {" "}
          <Hash className="h-3 w-3" /> <span>Merkle Root:</span>{" "}
          <code className="font-mono text-blue-400 truncate max-w-[200px]" title={merkleRoot}>
            {" "}
            {merkleRoot.substring(0, 16)}...
          </code>{" "}
        </div>
      )}
    </div>
  );
}

function getStepIcon(step: number) {
  switch (step) {
    case 1:
      return <Landmark className="h-4 w-4" />;
    case 2:
      return <FileText className="h-4 w-4" />;
    case 3:
      return <ShieldCheck className="h-4 w-4" />;
    case 4:
      return <Scale className="h-4 w-4" />;
    case 5:
      return <Key className="h-4 w-4" />;
    case 6:
      return <BarChart3 className="h-4 w-4" />;
    case 7:
      return <Package className="h-4 w-4" />;
    case 8:
      return <Award className="h-4 w-4" />;
    default:
      return null;
  }
}

function generateStep2Data(businessLine: string) {
  const letters = [
    {
      id: "IL 1170",
      title: "Authority to Provide Cryptocurrency Custody Services",
      year: 2020,
      applicable: true,
      authority: "Confirmed",
    },
    {
      id: "IL 1172",
      title: "Authority to Hold Stablecoin Reserves",
      year: 2021,
      applicable: businessLine === "Stablecoin Issuance",
      authority: businessLine === "Stablecoin Issuance" ? "Confirmed" : "Not Applicable",
    },
    {
      id: "IL 1174",
      title: "Authority to Use Independent Node Verification Networks",
      year: 2021,
      applicable: businessLine === "DLT-Based Settlement",
      authority: businessLine === "DLT-Based Settlement" ? "Confirmed" : "Conditional",
    },
    {
      id: "IL 1183",
      title: "Authority to Engage in Certain Stablecoin Activities",
      year: 2023,
      applicable: businessLine === "Stablecoin Issuance" || businessLine === "Crypto Trading Desk",
      authority:
        businessLine === "Stablecoin Issuance" || businessLine === "Crypto Trading Desk"
          ? "Confirmed"
          : "Not Applicable",
    },
    {
      id: "IL 1184",
      title: "Reaffirmation of Crypto Asset Custody Authority",
      year: 2024,
      applicable: true,
      authority: "Confirmed",
    },
  ];

  const activityMapping = {
    "Digital Asset Custody": ["IL 1170", "IL 1184"],
    "Crypto Trading Desk": ["IL 1170", "IL 1183", "IL 1184"],
    "Stablecoin Issuance": ["IL 1170", "IL 1172", "IL 1183", "IL 1184"],
    "DLT-Based Settlement": ["IL 1170", "IL 1174", "IL 1184"],
  };

  return {
    interpretiveLetters: letters,
    activityMapping: activityMapping[businessLine as keyof typeof activityMapping] || [
      "IL 1170",
      "IL 1184",
    ],
    assessmentDate: new Date().toISOString(),
    regulatoryBasis: "12 USC 92a, 12 USC 24 (Seventh)",
    supervisoryGuidance: "OCC Bulletin 2023-17",
  };
}

function generateStep3Data() {
  return {
    framework: "OCC Custody Handbook (Comptrollers Handbook - Asset Management)",
    controls: [
      {
        control: "Asset Segregation",
        status: "warning",
        score: 75,
        detail: "Client assets segregated but omnibus sub-accounting requires enhancement",
      },
      {
        control: "Cold/Hot Wallet Architecture",
        status: "pass",
        score: 92,
        detail: "95% cold storage ratio with air-gapped HSM infrastructure",
      },
      {
        control: "Multi-Signature Controls",
        status: "pass",
        score: 88,
        detail: "3-of-5 multi-sig with geographically distributed key holders",
      },
      {
        control: "Reconciliation Procedures",
        status: "warning",
        score: 70,
        detail: "Daily reconciliation in place; real-time monitoring recommended",
      },
      {
        control: "Insurance Coverage",
        status: "fail",
        score: 45,
        detail: "Current coverage $50M; recommended minimum $200M for projected AUC",
      },
      {
        control: "Client Asset Accounting",
        status: "pass",
        score: 85,
        detail: "GAAP-compliant trust accounting with quarterly statements",
      },
    ],
    overallScore: 78,
    assessmentHash: generateHash(64),
  };
}

function generateStep4Data() {
  return {
    framework: "12 CFR Part 9 - Fiduciary Activities of National Banks",
    evaluations: [
      {
        area: "Fiduciary Role Classification",
        status: "pass",
        score: 85,
        detail:
          "Classified as directed trustee with limited discretion; roles documented per 12 CFR 9.2",
      },
      {
        area: "Conflict of Interest Controls",
        status: "pass",
        score: 80,
        detail: "Information barriers established; personal trading restrictions in effect",
      },
      {
        area: "Investment Authority Documentation",
        status: "warning",
        score: 75,
        detail:
          "Investment policy statements cover traditional assets; digital asset addendum needed",
      },
      {
        area: "Account Administration Procedures",
        status: "pass",
        score: 88,
        detail: "Account acceptance, review, and termination procedures formalized",
      },
      {
        area: "Annual Audit Requirements",
        status: "pass",
        score: 90,
        detail: "Independent audit program aligned with 12 CFR 9.9; last audit: clean opinion",
      },
    ],
    overallScore: 82,
    complianceOfficer: "Chief Fiduciary Officer",
    nextAuditDate: "2026-06-15",
    assessmentHash: generateHash(64),
  };
}

function generateStep5Data() {
  return {
    framework: "NIST SP 800-57 Rev. 5 - Recommendation for Key Management",
    lifecycle: [
      {
        phase: "Key Generation",
        status: "pass",
        score: 95,
        algorithm: "AES-256-GCM / RSA-4096 / ECDSA secp256k1",
        detail: "FIPS 140-2 validated DRBG for entropy; ceremony procedures documented",
      },
      {
        phase: "Key Distribution",
        status: "pass",
        score: 90,
        algorithm: "TLS 1.3 / Shamir Secret Sharing",
        detail: "Secure key transport via hardware tokens; split knowledge enforced",
      },
      {
        phase: "Key Storage",
        status: "pass",
        score: 94,
        algorithm: "HSM FIPS 140-2 Level 3",
        detail: "Thales Luna Network HSM 7; tamper-evident logging enabled",
      },
      {
        phase: "Key Usage",
        status: "pass",
        score: 88,
        algorithm: "Defined cryptoperiods per SP 800-57 Table 1",
        detail: "Cryptoperiod policies enforced; usage counters monitored",
      },
      {
        phase: "Key Rotation",
        status: "pass",
        score: 90,
        algorithm: "Automated rotation via KMS orchestrator",
        detail: "Quarterly rotation for signing keys; annual for master keys",
      },
      {
        phase: "Key Destruction",
        status: "pass",
        score: 89,
        algorithm: "NIST SP 800-88 Rev. 1 zeroization",
        detail: "Cryptographic erasure with certificate of destruction generated",
      },
    ],
    overallScore: 91,
    hsmVendor: "Thales Luna Network HSM 7",
    fipsLevel: "FIPS 140-2 Level 3",
    assessmentHash: generateHash(64),
  };
}

function generateStep6Data() {
  return {
    framework:
      "OCC Safety & Soundness Standards + Heightened Standards (12 CFR Part 30, Appendix D)",
    riskCategories: [
      {
        category: "Operational Risk",
        rating: "Medium",
        score: 65,
        color: "text-yellow-400",
        kris: [
          "System uptime: 99.97%",
          "Incident response time: <15 min",
          "Change failure rate: 2.1%",
        ],
      },
      {
        category: "Strategic Risk",
        rating: "Low",
        score: 85,
        color: "text-emerald-400",
        kris: [
          "Market alignment score: 92%",
          "Competitive positioning: Strong",
          "Board oversight: Quarterly review",
        ],
      },
      {
        category: "Compliance Risk",
        rating: "Medium-High",
        score: 55,
        color: "text-orange-400",
        kris: [
          "Regulatory examination findings: 3 open",
          "BSA/AML SAR filing timeliness: 98%",
          "Training completion: 94%",
        ],
      },
      {
        category: "Credit Risk",
        rating: "Low",
        score: 90,
        color: "text-emerald-400",
        kris: [
          "Counterparty exposure: Within limits",
          "Collateral coverage ratio: 150%",
          "Concentration risk: Diversified",
        ],
      },
      {
        category: "Liquidity Risk",
        rating: "Low",
        score: 88,
        color: "text-emerald-400",
        kris: [
          "Liquidity coverage ratio: 135%",
          "Redemption processing: T+1",
          "Stress test buffer: 25%",
        ],
      },
      {
        category: "Reputation Risk",
        rating: "Medium",
        score: 70,
        color: "text-yellow-400",
        kris: [
          "Customer complaint rate: 0.02%",
          "Media sentiment: Neutral-positive",
          "Social media monitoring: Active",
        ],
      },
    ],
    overallRating: "Satisfactory with Conditions",
    compositeScore: 72,
    conditions: [
      "Enhance insurance coverage to meet projected AUC growth",
      "Complete digital asset addendum to investment policy statements",
      "Implement real-time reconciliation monitoring system",
    ],
    assessmentHash: generateHash(64),
  };
}

function generateStep7Data(bankType: string, businessLine: string) {
  const docs = [
    {
      name: "Activity Notification Letter",
      size: "2.4 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Risk Assessment Report",
      size: "8.7 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Board Resolution - Digital Asset Custody",
      size: "1.2 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Business Plan - Digital Asset Services",
      size: "5.3 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "BSA/AML Compliance Plan",
      size: "4.1 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "IT Security Plan (FFIEC CAT Aligned)",
      size: "6.8 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Insurance Certificates",
      size: "3.2 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Capital Adequacy Analysis",
      size: "2.9 MB",
      format: "XLSX",
      checksum: generateHash(32),
      status: "Generated",
    },
  ];

  return {
    packageId: `OCC-PKG-${Date.now().toString(36).toUpperCase()}`,
    institution: bankType,
    activity: businessLine,
    totalDocuments: docs.length,
    totalSize: "34.6 MB",
    documents: docs,
    packageHash: generateHash(64),
    generatedAt: new Date().toISOString(),
    submissionDeadline: "2026-04-30T23:59:59Z",
    regulatoryContact: "Office of the Comptroller of the Currency, Chief Counsels Office",
  };
}

function generateStep8Data(sessionId: string) {
  return {
    certificateId: `OCC-CERT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    readinessScore: 84,
    frameworksCovered: 7,
    frameworkList: [
      "OCC Custody Handbook",
      "12 CFR Part 9 (Fiduciary Activities)",
      "NIST SP 800-57 (Key Management)",
      "OCC Safety & Soundness Standards",
      "OCC Heightened Standards (12 CFR Part 30)",
      "FFIEC IT Examination Handbook",
      "BSA/AML Compliance Framework",
    ],
    identifiedGaps: 3,
    gapDetails: [
      {
        gap: "Insurance coverage below recommended threshold",
        severity: "High",
        remediation: "Engage specialty digital asset insurer; target $200M coverage",
      },
      {
        gap: "Real-time reconciliation not yet implemented",
        severity: "Medium",
        remediation: "Deploy continuous reconciliation engine with blockchain indexing",
      },
      {
        gap: "Digital asset investment policy addendum pending",
        severity: "Medium",
        remediation: "Draft and obtain board approval for digital asset IPS addendum",
      },
    ],
    remediationTimeline: 45,
    evidenceHash: generateHash(64),
    merkleRoot: generateHash(64),
    issuedAt: new Date().toISOString(),
    validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    sessionId,
    signatureAlgorithm: "ECDSA-secp256k1",
    digitalSignature: generateHash(128),
  };
}

export default function OccCustodyReadinessDemo() {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    bankType: null,
    businessLine: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
    readinessScore: null,
    createdAt: null,
    updatedAt: null,
    evidenceHash: null,
    merkleRoot: null,
  });

  const [selectedBankType, setSelectedBankType] = useState<string>("");
  const [selectedBusinessLine, setSelectedBusinessLine] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const updateStep = (step: number, updates: Partial<DemoStep>) => {
    setDemoState((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.step === step ? { ...s, ...updates } : s)),
    }));
  };

  const simulateDelay = (min: number = 800, max: number = 1500): Promise<void> => {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise((resolve) => setTimeout(resolve, delay));
  };

  const handleReset = () => {
    setDemoState({
      sessionId: null,
      bankType: null,
      businessLine: null,
      currentStep: 0,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
      readinessScore: null,
      createdAt: null,
      updatedAt: null,
      evidenceHash: null,
      merkleRoot: null,
    });
    setSelectedBankType("");
    setSelectedBusinessLine("");
    setIsProcessing(false);
    toast({ title: "Demo Reset", description: "The demo has been reset to its initial state." });
  };

  const startDemo = async () => {
    if (!selectedBankType || !selectedBusinessLine) {
      toast({
        title: "Selection Required",
        description: "Please select both bank type and business line",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    updateStep(1, { status: "in_progress" });

    await simulateDelay();

    const sessionId = generateSessionId();
    const now = new Date().toISOString();

    setDemoState((prev) => ({
      ...prev,
      sessionId,
      bankType: selectedBankType,
      businessLine: selectedBusinessLine,
      currentStep: 1,
      createdAt: now,
      updatedAt: now,
      evidenceHash: generateHash(64),
    }));

    updateStep(1, {
      status: "completed",
      data: {
        bankType: selectedBankType,
        businessLine: selectedBusinessLine,
        charterType:
          selectedBankType === "National Bank"
            ? "National Charter (OCC Primary Regulator)"
            : selectedBankType === "Federal Savings Association"
              ? "Federal Thrift Charter (OCC Primary Regulator)"
              : "State Charter (OCC-Supervised)",
        fdic: "FDIC Insured",
        federalReserve: "Federal Reserve Member",
        occDistrict: "Northeastern District",
        totalAssets: "$48.2 Billion",
        trustAssetsUnderCustody: "$12.7 Billion",
        riskProfile: "Well-Capitalized",
      },
    });

    setIsProcessing(false);
    toast({
      title: "Bank Profile Configured",
      description: `${selectedBankType}profile created for${selectedBusinessLine}`,
    });
  };

  const runNextStep = async () => {
    const nextStep = demoState.currentStep + 1;
    if (nextStep > 8 || isProcessing) return;

    setIsProcessing(true);
    updateStep(nextStep, { status: "in_progress" });

    await simulateDelay();

    let stepData: any = null;
    const now = new Date().toISOString();

    switch (nextStep) {
      case 2:
        stepData = generateStep2Data(demoState.businessLine || "Digital Asset Custody");
        break;
      case 3:
        stepData = generateStep3Data();
        break;
      case 4:
        stepData = generateStep4Data();
        break;
      case 5:
        stepData = generateStep5Data();
        break;
      case 6:
        stepData = generateStep6Data();
        break;
      case 7:
        stepData = generateStep7Data(
          demoState.bankType || "National Bank",
          demoState.businessLine || "Digital Asset Custody",
        );
        break;
      case 8:
        stepData = generateStep8Data(demoState.sessionId || "");
        break;
    }

    setDemoState((prev) => ({
      ...prev,
      currentStep: nextStep,
      updatedAt: now,
      evidenceHash: generateHash(64),
      merkleRoot: nextStep >= 7 ? generateHash(64) : prev.merkleRoot,
      readinessScore: nextStep === 8 ? 84 : prev.readinessScore,
    }));

    updateStep(nextStep, { status: "completed", data: stepData });
    setIsProcessing(false);

    toast({
      title: `Step ${nextStep} Complete`,
      description: `${DEMO_STEPS[nextStep - 1].name}finished successfully`,
    });
  };

  const handleDownloadCertificate = () => {
    const certData = demoState.steps[7]?.data;
    if (!certData) return;
    const blob = new Blob([JSON.stringify(certData, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `occ-readiness-certificate-${certData.certificateId}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    toast({ title: "Certificate Downloaded", description: "OCC readiness certificate saved." });
  };

  const handleExportPackage = () => {
    const allData = {
      session: {
        sessionId: demoState.sessionId,
        bankType: demoState.bankType,
        businessLine: demoState.businessLine,
        createdAt: demoState.createdAt,
        updatedAt: demoState.updatedAt,
        evidenceHash: demoState.evidenceHash,
        merkleRoot: demoState.merkleRoot,
      },
      steps: demoState.steps.map((s) => ({
        step: s.step,
        name: s.name,
        status: s.status,
        data: s.data,
      })),
      readinessScore: demoState.readinessScore,
    };
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `occ-full-package-${demoState.sessionId}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    toast({ title: "Package Exported", description: "Full OCC assessment package downloaded." });
  };

  const progressValue = (demoState.steps.filter((s) => s.status === "completed").length / 8) * 100;
  const isComplete = demoState.currentStep === 8 && demoState.steps[7]?.status === "completed";

  const renderStepContent = () => {
    if (demoState.currentStep === 0) {
      return (
        <Card className="border-dashed border-2 border-zinc-700 bg-zinc-900/50">
          {" "}
          <CardContent className="flex flex-col items-center justify-center py-12 gap-6">
            {" "}
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
              {" "}
              <Landmark className="h-8 w-8 text-emerald-400" />{" "}
            </div>{" "}
            <div className="text-center space-y-2">
              {" "}
              <h3 className="text-lg font-semibold">Configure Bank Profile</h3>{" "}
              <p className="text-sm text-muted-foreground max-w-md">
                Select your institution type
              </p>{" "}
            </div>{" "}
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-lg">
              {" "}
              <div className="flex-1 space-y-2">
                {" "}
                <label className="text-xs font-medium text-muted-foreground">
                  Institution Type
                </label>{" "}
                <Select
                  value={selectedBankType}
                  onValueChange={setSelectedBankType}
                  data-testid="select-bank-type"
                >
                  {" "}
                  <SelectTrigger data-testid="select-bank-type-trigger">
                    {" "}
                    <SelectValue placeholder="Select bank type" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="National Bank">National Bank</SelectItem>{" "}
                    <SelectItem value="Federal Savings Association">
                      Federal Savings Association
                    </SelectItem>{" "}
                    <SelectItem value="State-Chartered Bank (OCC-supervised)">
                      State-Chartered Bank (OCC-supervised)
                    </SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
              <div className="flex-1 space-y-2">
                {" "}
                <label className="text-xs font-medium text-muted-foreground">
                  Business Line
                </label>{" "}
                <Select
                  value={selectedBusinessLine}
                  onValueChange={setSelectedBusinessLine}
                  data-testid="select-business-line"
                >
                  {" "}
                  <SelectTrigger data-testid="select-business-line-trigger">
                    {" "}
                    <SelectValue placeholder="Select business line" />{" "}
                  </SelectTrigger>{" "}
                  <SelectContent>
                    {" "}
                    <SelectItem value="Digital Asset Custody">
                      Digital Asset Custody
                    </SelectItem>{" "}
                    <SelectItem value="Crypto Trading Desk">Crypto Trading Desk</SelectItem>{" "}
                    <SelectItem value="Stablecoin Issuance">Stablecoin Issuance</SelectItem>{" "}
                    <SelectItem value="DLT-Based Settlement">DLT-Based Settlement</SelectItem>{" "}
                  </SelectContent>{" "}
                </Select>{" "}
              </div>{" "}
            </div>{" "}
            <Button
              onClick={startDemo}
              disabled={!selectedBankType || !selectedBusinessLine || isProcessing}
              data-testid="button-start-demo"
            >
              {" "}
              {isProcessing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Landmark className="h-4 w-4 mr-2" />
              )}
              Begin OCC Assessment
            </Button>{" "}
          </CardContent>{" "}
        </Card>
      );
    }

    const currentStepData = demoState.steps[demoState.currentStep - 1];
    if (!currentStepData || !currentStepData.data) {
      return (
        <Card>
          {" "}
          <CardContent className="flex items-center justify-center py-12">
            {" "}
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />{" "}
          </CardContent>{" "}
        </Card>
      );
    }

    switch (demoState.currentStep) {
      case 1:
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <Landmark className="h-4 w-4 text-emerald-400" /> Bank Profile Summary
              </CardTitle>{" "}
              <CardDescription>Institution profile configured</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <CodeBlock data={currentStepData.data} title="bank_profile.json" />{" "}
            </CardContent>{" "}
          </Card>
        );

      case 2: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <FileText className="h-4 w-4 text-emerald-400" /> OCC Interpretive Letter Mapping
              </CardTitle>{" "}
              <CardDescription>Activities mapped to relevant OCC interpretive</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="space-y-2">
                {" "}
                {data.interpretiveLetters.map((letter: any) => (
                  <div
                    key={letter.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-zinc-900/50 border border-zinc-800"
                  >
                    {" "}
                    <div className="flex items-center gap-3 min-w-0">
                      {" "}
                      <Badge
                        variant="outline"
                        className={`shrink-0 ${data.activityMapping.includes(letter.id) ? "text-emerald-400 border-emerald-500/30" : "text-zinc-500 border-zinc-700"}`}
                      >
                        {" "}
                        {letter.id}
                      </Badge>{" "}
                      <div className="min-w-0">
                        {" "}
                        <p className="text-sm truncate">{letter.title}</p>{" "}
                        <p className="text-xs text-muted-foreground">{letter.year}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Badge
                      variant="secondary"
                      className={`shrink-0 ${
                        letter.authority === "Confirmed"
                          ? "text-emerald-400"
                          : letter.authority === "Conditional"
                            ? "text-yellow-400"
                            : "text-zinc-500"
                      }`}
                    >
                      {" "}
                      {letter.authority}
                    </Badge>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  regulatoryBasis: data.regulatoryBasis,
                  supervisoryGuidance: data.supervisoryGuidance,
                  applicableLetters: data.activityMapping,
                  assessmentDate: data.assessmentDate,
                }}
                title="regulatory_mapping.json"
              />{" "}
            </CardContent>{" "}
          </Card>
        );
      }

      case 3: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Custody Controls Assessment
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">Overall Score</span>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Progress value={data.overallScore} className="w-24 h-2" />{" "}
                  <span className="text-sm font-mono text-amber-400">
                    {data.overallScore}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {data.controls.map((control: any) => (
                  <div
                    key={control.control}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {control.status === "pass" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : control.status === "warning" ? (
                          <AlertTriangle className="h-4 w-4 text-yellow-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-400" />
                        )}
                        <span className="text-sm font-medium">{control.control}</span>{" "}
                      </div>{" "}
                      <Badge
                        variant="outline"
                        className={`${
                          control.status === "pass"
                            ? "text-emerald-400 border-emerald-500/30"
                            : control.status === "warning"
                              ? "text-yellow-400 border-yellow-500/30"
                              : "text-red-400 border-red-500/30"
                        }`}
                      >
                        {" "}
                        {control.score}%
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{control.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  assessmentHash: data.assessmentHash,
                  framework: data.framework,
                  score: data.overallScore,
                }}
                title="custody_assessment.json"
              />{" "}
            </CardContent>{" "}
          </Card>
        );
      }

      case 4: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <Scale className="h-4 w-4 text-emerald-400" /> Fiduciary Duty Evaluation
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">Overall Score</span>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Progress value={data.overallScore} className="w-24 h-2" />{" "}
                  <span className="text-sm font-mono text-emerald-400">
                    {data.overallScore}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {data.evaluations.map((evaluation: any) => (
                  <div
                    key={evaluation.area}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {evaluation.status === "pass" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-yellow-400" />
                        )}
                        <span className="text-sm font-medium">{evaluation.area}</span>{" "}
                      </div>{" "}
                      <Badge
                        variant="outline"
                        className={`${
                          evaluation.status === "pass"
                            ? "text-emerald-400 border-emerald-500/30"
                            : "text-yellow-400 border-yellow-500/30"
                        }`}
                      >
                        {" "}
                        {evaluation.score}%
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{evaluation.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  complianceOfficer: data.complianceOfficer,
                  nextAuditDate: data.nextAuditDate,
                  assessmentHash: data.assessmentHash,
                }}
                title="fiduciary_evaluation.json"
              />{" "}
            </CardContent>{" "}
          </Card>
        );
      }

      case 5: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <Key className="h-4 w-4 text-emerald-400" /> NIST 800-57 Key Management Assessment
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <div className="space-y-1">
                  {" "}
                  <span className="text-sm font-medium">Overall Score</span>{" "}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {" "}
                    <Lock className="h-3 w-3" />{" "}
                    <span>
                      HSM: {data.hsmVendor} | {data.fipsLevel}
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Progress value={data.overallScore} className="w-24 h-2" />{" "}
                  <span className="text-sm font-mono text-emerald-400">
                    {data.overallScore}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {data.lifecycle.map((phase: any) => (
                  <div
                    key={phase.phase}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <CheckCircle className="h-4 w-4 text-emerald-400" />{" "}
                        <span className="text-sm font-medium">{phase.phase}</span>{" "}
                      </div>{" "}
                      <Badge variant="outline" className="text-emerald-400 border-emerald-500/30">
                        {" "}
                        {phase.score}%
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">
                      {" "}
                      <span className="text-zinc-400 font-mono">{phase.algorithm}</span>{" "}
                    </p>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{phase.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  assessmentHash: data.assessmentHash,
                  hsmVendor: data.hsmVendor,
                  fipsLevel: data.fipsLevel,
                  score: data.overallScore,
                }}
                title="key_management.json"
              />{" "}
            </CardContent>{" "}
          </Card>
        );
      }

      case 6: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <BarChart3 className="h-4 w-4 text-emerald-400" /> Risk Assessment Dashboard
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">Composite Rating</span>{" "}
                <Badge variant="outline" className="text-amber-400 border-amber-500/30">
                  {" "}
                  {data.overallRating}
                </Badge>{" "}
              </div>{" "}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {" "}
                {data.riskCategories.map((risk: any) => (
                  <div
                    key={risk.category}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-2"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <span className="text-sm font-medium">{risk.category}</span>{" "}
                      <Badge variant="outline" className={`${risk.color} border-current/30`}>
                        {" "}
                        {risk.rating}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="space-y-1">
                      {" "}
                      {risk.kris.map((kri: string, i: number) => (
                        <p
                          key={i}
                          className="text-xs text-muted-foreground flex items-start gap-1.5"
                        >
                          {" "}
                          <span className="text-zinc-600 mt-0.5">--</span> {kri}
                        </p>
                      ))}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Conditions for Satisfactory Rating
                </p>{" "}
                {data.conditions.map((condition: string, i: number) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 p-2 rounded-md bg-amber-500/5 border border-amber-500/20"
                  >
                    {" "}
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-400 mt-0.5 shrink-0" />{" "}
                    <p className="text-xs text-amber-200">{condition}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  compositeScore: data.compositeScore,
                  overallRating: data.overallRating,
                  assessmentHash: data.assessmentHash,
                }}
                title="risk_assessment.json"
              />{" "}
            </CardContent>{" "}
          </Card>
        );
      }

      case 7: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <Package className="h-4 w-4 text-emerald-400" /> OCC Submission Package
              </CardTitle>{" "}
              <CardDescription>Package ID: {data.packageId}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <div className="space-y-0.5">
                  {" "}
                  <span className="text-sm font-medium">
                    {data.totalDocuments} Documents Compiled
                  </span>{" "}
                  <p className="text-xs text-muted-foreground">Total size: {data.totalSize}</p>{" "}
                </div>{" "}
                <Badge variant="outline" className="text-emerald-400 border-emerald-500/30">
                  Ready
                </Badge>{" "}
              </div>{" "}
              <div className="space-y-1.5">
                {" "}
                {data.documents.map((doc: any) => (
                  <div
                    key={doc.name}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-zinc-900/50 border border-zinc-800"
                  >
                    {" "}
                    <div className="flex items-center gap-2 min-w-0">
                      {" "}
                      <FileCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />{" "}
                      <span className="text-sm truncate">{doc.name}</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-3 shrink-0">
                      {" "}
                      <span className="text-xs text-muted-foreground">{doc.size}</span>{" "}
                      <code className="text-xs font-mono text-zinc-500">
                        {doc.checksum.substring(0, 8)}...
                      </code>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  packageId: data.packageId,
                  packageHash: data.packageHash,
                  generatedAt: data.generatedAt,
                  submissionDeadline: data.submissionDeadline,
                  regulatoryContact: data.regulatoryContact,
                }}
                title="submission_manifest.json"
              />{" "}
            </CardContent>{" "}
          </Card>
        );
      }

      case 8: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <Award className="h-4 w-4 text-emerald-400" /> OCC Custody Readiness Certificate
              </CardTitle>{" "}
              <CardDescription>Certificate ID: {data.certificateId}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-emerald-400">{data.readinessScore}%</p>{" "}
                  <p className="text-xs text-muted-foreground">Readiness Score</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-blue-400">{data.frameworksCovered}</p>{" "}
                  <p className="text-xs text-muted-foreground">Frameworks</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-amber-400">{data.identifiedGaps}</p>{" "}
                  <p className="text-xs text-muted-foreground">Gaps Found</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-purple-400">
                    {data.remediationTimeline}d
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Remediation</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Framework Coverage
                </p>{" "}
                <div className="flex flex-wrap gap-1.5">
                  {" "}
                  {data.frameworkList.map((fw: string) => (
                    <Badge key={fw} variant="secondary" className="text-xs">
                      {fw}
                    </Badge>
                  ))}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Identified Gaps & Remediation
                </p>{" "}
                {data.gapDetails.map((gap: any, i: number) => (
                  <div
                    key={i}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <span className="text-sm">{gap.gap}</span>{" "}
                      <Badge
                        variant="outline"
                        className={`${
                          gap.severity === "High"
                            ? "text-red-400 border-red-500/30"
                            : "text-yellow-400 border-yellow-500/30"
                        }`}
                      >
                        {" "}
                        {gap.severity}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground">{gap.remediation}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  certificateId: data.certificateId,
                  readinessScore: data.readinessScore,
                  evidenceHash: data.evidenceHash,
                  merkleRoot: data.merkleRoot,
                  issuedAt: data.issuedAt,
                  validUntil: data.validUntil,
                  signatureAlgorithm: data.signatureAlgorithm,
                  digitalSignature: data.digitalSignature.substring(0, 64) + "...",
                }}
                title="readiness_certificate.json"
              />{" "}
              <div className="flex flex-wrap gap-3 pt-2">
                {" "}
                <Button
                  onClick={handleDownloadCertificate}
                  data-testid="button-download-certificate"
                >
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Download Certificate
                </Button>{" "}
                <Button
                  variant="outline"
                  onClick={handleExportPackage}
                  data-testid="button-export-package"
                >
                  {" "}
                  <Package className="h-4 w-4 mr-2" /> Export Full Package
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <SampleDataBanner
        message="This demo uses simulated data for illustration. No real banking data is created or stored."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {" "}
        <div className="space-y-4">
          {" "}
          <div className="flex items-center gap-4">
            {" "}
            <Button
              variant="ghost"
              size="icon"
              data-testid="button-back"
              asChild
              aria-label="Go back"
            >
              <Link href="/demos">
                {" "}
                <ArrowLeft className="h-5 w-5" />{" "}
              </Link>
            </Button>{" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-3 rounded-lg bg-primary/10">
                {" "}
                <Shield className="h-8 w-8 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold" data-testid="text-page-title">
                  OCC Digital Asset Custody Readiness
                </h1>{" "}
                <p className="text-sm text-muted-foreground">
                  Prove readiness for OCC digital asset custody
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between text-sm">
              {" "}
              <span className="text-muted-foreground">Assessment Progress</span>{" "}
              <div className="flex items-center gap-2">
                {" "}
                {demoState.readinessScore !== null && (
                  <Badge variant="outline" className="text-emerald-400">
                    {" "}
                    Score: {demoState.readinessScore}%
                  </Badge>
                )}
                <span className="font-mono text-emerald-400">
                  {Math.round(progressValue)}%
                </span>{" "}
              </div>{" "}
            </div>{" "}
            <Progress value={progressValue} className="h-2" data-testid="progress-demo" />{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {" "}
          <div className="lg:col-span-1 space-y-3">
            {" "}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-sm">Assessment Steps</CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-1">
                {" "}
                {demoState.steps.map((step) => (
                  <div
                    key={step.step}
                    className={`flex items-center gap-3 p-2 rounded-md transition-colors ${
                      step.step === demoState.currentStep ? "bg-primary/5" : ""
                    }`}
                    data-testid={`step-indicator-${step.step}`}
                  >
                    {" "}
                    <StepIndicator
                      step={step.step}
                      currentStep={demoState.currentStep}
                      status={step.status}
                    />{" "}
                    <div className="min-w-0">
                      {" "}
                      <p
                        className={`text-xs font-medium truncate ${
                          step.status === "completed"
                            ? "text-emerald-400"
                            : step.step === demoState.currentStep
                              ? "text-foreground"
                              : "text-muted-foreground"
                        }`}
                      >
                        {" "}
                        {step.name}
                      </p>{" "}
                      <p className="text-xs text-muted-foreground truncate">
                        {step.description}
                      </p>{" "}
                    </div>{" "}
                  </div>
                ))}
              </CardContent>{" "}
            </Card>{" "}
            {demoState.sessionId && (
              <SessionInfo
                sessionId={demoState.sessionId}
                createdAt={demoState.createdAt}
                updatedAt={demoState.updatedAt}
                evidenceHash={demoState.evidenceHash}
                merkleRoot={demoState.merkleRoot}
              />
            )}
            <div className="flex flex-col gap-2">
              {" "}
              {demoState.currentStep > 0 && demoState.currentStep < 8 && (
                <Button
                  onClick={runNextStep}
                  disabled={isProcessing || isComplete}
                  className="w-full"
                  data-testid="button-run-next-step"
                >
                  {" "}
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4 mr-2" />
                  )}
                  Run Next Step
                </Button>
              )}
              {demoState.currentStep > 0 && (
                <Button
                  variant="outline"
                  onClick={handleReset}
                  disabled={isProcessing}
                  className="w-full"
                  data-testid="button-reset-demo"
                >
                  {" "}
                  <RefreshCw className="h-4 w-4 mr-2" /> Reset Demo
                </Button>
              )}
            </div>{" "}
          </div>{" "}
          <div className="lg:col-span-3"> {renderStepContent()}</div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
