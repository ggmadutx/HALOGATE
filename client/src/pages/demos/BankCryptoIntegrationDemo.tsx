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
  CheckCircle,
  Shield,
  FileText,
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
  Lock,
  Building2,
  Users,
  Cpu,
  Briefcase,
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
  selectedService: string | null;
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
    name: "Service Scope Selection",
    status: "pending",
    description: "Select crypto services to offer",
  },
  {
    step: 2,
    name: "Regulatory Mapping",
    status: "pending",
    description: "Map services to OCC requirements",
  },
  {
    step: 3,
    name: "BSA/AML Gap Analysis",
    status: "pending",
    description: "Assess AML program readiness",
  },
  {
    step: 4,
    name: "Capital Adequacy Check",
    status: "pending",
    description: "OCC Safety & Soundness evaluation",
  },
  {
    step: 5,
    name: "Consumer Compliance Review",
    status: "pending",
    description: "US consumer protection assessment",
  },
  {
    step: 6,
    name: "Technology Risk Assessment",
    status: "pending",
    description: "NIST 800-57 + OCC Heightened Standards",
  },
  {
    step: 7,
    name: "Board Governance Package",
    status: "pending",
    description: "Generate board-ready documentation",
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
  return `bci-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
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
      return <Briefcase className="h-4 w-4" />;
    case 2:
      return <FileText className="h-4 w-4" />;
    case 3:
      return <ShieldCheck className="h-4 w-4" />;
    case 4:
      return <Scale className="h-4 w-4" />;
    case 5:
      return <Users className="h-4 w-4" />;
    case 6:
      return <Cpu className="h-4 w-4" />;
    case 7:
      return <Package className="h-4 w-4" />;
    default:
      return null;
  }
}

const SERVICE_OPTIONS = [
  "Digital Asset Custody",
  "Crypto Trading Desk",
  "Stablecoin Issuance",
  "DLT-Based Payments",
  "Tokenized Securities",
];

function generateStep1Data(selectedService: string) {
  const serviceMatrix: Record<string, { segments: string[]; revenue: string; complexity: string }> =
    {
      "Digital Asset Custody": {
        segments: ["Institutional Investors", "Hedge Funds", "Family Offices", "Pension Funds"],
        revenue: "$12M-18M ARR (Year 1)",
        complexity: "High",
      },
      "Crypto Trading Desk": {
        segments: ["High-Net-Worth Individuals", "Corporate Treasuries", "Asset Managers"],
        revenue: "$8M-14M ARR (Year 1)",
        complexity: "Very High",
      },
      "Stablecoin Issuance": {
        segments: [
          "Payment Processors",
          "Remittance Services",
          "Corporate Clients",
          "Retail Banking",
        ],
        revenue: "$20M-35M ARR (Year 1)",
        complexity: "Very High",
      },
      "DLT-Based Payments": {
        segments: ["Cross-Border Payments", "Correspondent Banking", "Trade Finance"],
        revenue: "$6M-10M ARR (Year 1)",
        complexity: "Medium-High",
      },
      "Tokenized Securities": {
        segments: ["Private Equity Funds", "Real Estate Investment Trusts", "Wealth Management"],
        revenue: "$15M-25M ARR (Year 1)",
        complexity: "High",
      },
    };

  const selected = serviceMatrix[selectedService] || serviceMatrix["Digital Asset Custody"];

  return {
    primaryService: selectedService,
    targetCustomerSegments: selected.segments,
    estimatedRevenueImpact: selected.revenue,
    regulatoryComplexityRating: selected.complexity,
    implementationTimeline: selected.complexity === "Very High" ? "18-24 months" : "12-18 months",
    requiredFTEs: selected.complexity === "Very High" ? "35-50" : "20-35",
    capitalInvestment: selected.complexity === "Very High" ? "$8M-12M" : "$4M-8M",
    assessmentDate: new Date().toISOString(),
    assessmentHash: generateHash(64),
  };
}

function generateStep2Data(selectedService: string) {
  const activities = [
    {
      activity: selectedService,
      occStatus: "Green",
      interpretiveLetters:
        selectedService === "Stablecoin Issuance"
          ? ["IL 1170", "IL 1172", "IL 1183"]
          : selectedService === "Crypto Trading Desk"
            ? ["IL 1170", "IL 1183", "IL 1184"]
            : selectedService === "DLT-Based Payments"
              ? ["IL 1170", "IL 1174"]
              : ["IL 1170", "IL 1184"],
      bsaAml: "Required - Enhanced Due Diligence",
      regE:
        selectedService === "DLT-Based Payments" || selectedService === "Stablecoin Issuance"
          ? "Applicable"
          : "Limited Applicability",
      udaap: "High Scrutiny",
      stateLicensing:
        selectedService === "Crypto Trading Desk"
          ? "Money Transmitter License (varies by state)"
          : "National Bank Preemption",
    },
    {
      activity: "Blockchain Analytics Integration",
      occStatus: "Green",
      interpretiveLetters: ["IL 1170"],
      bsaAml: "Required - Core BSA Program",
      regE: "Not Applicable",
      udaap: "Standard",
      stateLicensing: "None Required",
    },
    {
      activity: "Fiat On/Off Ramp Services",
      occStatus: "Yellow",
      interpretiveLetters: ["IL 1170", "IL 1184"],
      bsaAml: "Required - Enhanced Monitoring",
      regE: "Applicable",
      udaap: "High Scrutiny",
      stateLicensing: "Covered under Bank Charter",
    },
  ];

  const regulatoryReferences = [
    {
      ref: "IL 1170",
      title: "Authority to Provide Cryptocurrency Custody Services",
      year: 2020,
      status: "Active",
    },
    {
      ref: "IL 1172",
      title: "Authority to Hold Stablecoin Reserves",
      year: 2021,
      status: "Active",
    },
    {
      ref: "IL 1174",
      title: "Authority to Use INVNs and Stablecoins for Payment",
      year: 2021,
      status: "Active",
    },
    {
      ref: "IL 1183",
      title: "Authority to Engage in Certain Stablecoin Activities",
      year: 2023,
      status: "Active",
    },
    {
      ref: "IL 1184",
      title: "Reaffirmation of Crypto Asset Custody Authority",
      year: 2024,
      status: "Active",
    },
  ];

  return {
    permissibleActivityMatrix: activities,
    regulatoryReferences,
    safetyAndSoundnessGuidance: "OCC Bulletin 2023-17 - Supervisory Non-Objection Process",
    occDistrict: "Northeastern District Office",
    supervisoryExaminer: "Large Bank Supervision Division",
    assessmentHash: generateHash(64),
  };
}

function generateStep3Data() {
  return {
    framework: "BSA/AML Program Assessment for Digital Asset Activities",
    overallComplianceScore: 58,
    controls: [
      {
        control: "Transaction Monitoring for Blockchain",
        status: "gap",
        score: 25,
        detail:
          "No blockchain-native transaction monitoring in place; current TMS limited to fiat rails only",
        priority: "Critical",
      },
      {
        control: "Wallet Screening Capability",
        status: "gap",
        score: 20,
        detail:
          "No integration with OFAC-compliant wallet screening providers; unable to screen against sanctioned addresses",
        priority: "Critical",
      },
      {
        control: "Travel Rule Compliance (FATF Rec. 16)",
        status: "partial",
        score: 60,
        detail:
          "Partial compliance via legacy wire transfer protocols; crypto-specific Travel Rule messaging not implemented",
        priority: "High",
      },
      {
        control: "SAR Filing for Crypto Transactions",
        status: "compliant",
        score: 92,
        detail:
          "FinCEN SAR filing procedures updated with crypto-specific typologies; 48-hour escalation SLA in effect",
        priority: "Maintenance",
      },
      {
        control: "CDD/EDD for Crypto Customers",
        status: "partial",
        score: 65,
        detail:
          "Standard CDD in place; enhanced due diligence procedures for high-risk crypto originators under development",
        priority: "High",
      },
      {
        control: "Sanctions Screening for Wallet Addresses",
        status: "gap",
        score: 15,
        detail:
          "No capability to screen wallet addresses against OFAC SDN list or Chainalysis sanctions oracle",
        priority: "Critical",
      },
    ],
    remediationPriorities: [
      {
        priority: 1,
        action: "Deploy blockchain analytics platform (Chainalysis/Elliptic)",
        timeline: "60 days",
        cost: "$450K annual license",
      },
      {
        priority: 2,
        action: "Implement OFAC wallet screening with real-time API integration",
        timeline: "45 days",
        cost: "$200K implementation",
      },
      {
        priority: 3,
        action: "Upgrade TMS with blockchain transaction monitoring rules",
        timeline: "90 days",
        cost: "$350K",
      },
      {
        priority: 4,
        action: "Build Travel Rule compliance messaging infrastructure",
        timeline: "120 days",
        cost: "$275K",
      },
    ],
    assessmentHash: generateHash(64),
  };
}

function generateStep4Data() {
  return {
    framework: "OCC Safety & Soundness - Capital Adequacy for Digital Asset Activities",
    currentCapitalPosition: {
      cet1Ratio: "12.8%",
      tier1CapitalRatio: "14.2%",
      totalCapitalRatio: "16.1%",
      leverageRatio: "9.4%",
      minimumCet1Required: "4.5%",
      capitalConservationBuffer: "2.5%",
      digitalAssetBuffer: "1.5% (recommended)",
    },
    stressTestScenarios: [
      {
        scenario: "Crypto Winter (-70% Drawdown)",
        description: "Sustained 70% decline in digital asset valuations over",
        projectedCet1Impact: "-1.8%",
        resultingCet1: "11.0%",
        minimumThreshold: "7.0%",
        result: "Pass",
        capitalSurplus: "$2.4B above minimum",
      },
      {
        scenario: "Stablecoin Run Event",
        description: "Rapid redemption of 40% of managed stablecoin reserves",
        projectedCet1Impact: "-2.1%",
        resultingCet1: "10.7%",
        minimumThreshold: "7.0%",
        result: "Pass",
        capitalSurplus: "$1.9B above minimum",
      },
      {
        scenario: "Operational Loss Event",
        description: "Major key compromise resulting in $150M loss with",
        projectedCet1Impact: "-0.9%",
        resultingCet1: "11.9%",
        minimumThreshold: "7.0%",
        result: "Pass",
        capitalSurplus: "$3.1B above minimum",
      },
    ],
    recommendation: "Adequate with additional buffer required",
    additionalBufferNeeded: "$350M in CET1-qualifying instruments",
    rationale:
      "Combined stress scenarios approach 2x threshold; additional buffer provides margin for concurrent events",
    assessmentHash: generateHash(64),
  };
}

function generateStep5Data() {
  return {
    framework: "US Consumer Compliance Framework - Digital Asset Services",
    overallScore: 71,
    checklist: [
      {
        item: "UDAAP Risk Assessment",
        status: "warning",
        score: 55,
        detail:
          "Unfair, deceptive, or abusive acts and practices risk assessment incomplete for crypto product marketing; fee structures require review for fairness",
        regulation: "Dodd-Frank Section 1031",
      },
      {
        item: "Reg E Error Resolution for Crypto",
        status: "gap",
        score: 30,
        detail:
          "Electronic Fund Transfer Act error resolution procedures not adapted for irreversible blockchain transactions; provisional credit framework undefined",
        regulation: "12 CFR Part 1005",
      },
      {
        item: "Truth-in-Lending Disclosures",
        status: "na",
        score: 100,
        detail:
          "Not applicable to current digital asset service scope; no credit extension involved in planned activities",
        regulation: "12 CFR Part 1026",
      },
      {
        item: "Privacy Notices per Reg P",
        status: "compliant",
        score: 90,
        detail:
          "Gramm-Leach-Bliley privacy notices updated to include digital asset data sharing practices; annual notice distributed",
        regulation: "12 CFR Part 1016",
      },
      {
        item: "E-SIGN Compliance for Digital Agreements",
        status: "compliant",
        score: 88,
        detail:
          "Electronic signatures infrastructure supports digital asset service agreements; consent workflows validated",
        regulation: "15 USC 7001",
      },
      {
        item: "Complaint Handling Procedures",
        status: "partial",
        score: 62,
        detail:
          "General complaint handling in place; crypto-specific complaint categories and escalation paths need definition",
        regulation: "OCC Bulletin 2014-44",
      },
      {
        item: "Fee Disclosure Transparency",
        status: "warning",
        score: 52,
        detail:
          "Gas fees, network fees, and spread-based pricing lack standardized disclosure format; comparison shopping tools absent",
        regulation: "UDAAP / Reg DD",
      },
    ],
    assessmentHash: generateHash(64),
  };
}

function generateStep6Data() {
  return {
    framework: "NIST SP 800-57 + OCC Heightened Standards (12 CFR Part 30, Appendix D)",
    overallScore: 76,
    controls: [
      {
        control: "Key Management Infrastructure",
        status: "compliant",
        score: 92,
        detail:
          "HSM-based key management with FIPS 140-2 Level 3 validation; key ceremony procedures documented and tested",
        risk: "Low",
      },
      {
        control: "Vendor/Third-Party Risk for Blockchain Providers",
        status: "warning",
        score: 62,
        detail:
          "Blockchain node infrastructure providers not yet subject to full OCC third-party risk management program; SLAs under negotiation",
        risk: "Medium-High",
      },
      {
        control: "Cloud Infrastructure Security",
        status: "compliant",
        score: 88,
        detail:
          "FedRAMP-authorized cloud environment with SOC 2 Type II attestation; encryption at rest and in transit enforced",
        risk: "Low",
      },
      {
        control: "API Security Controls",
        status: "compliant",
        score: 85,
        detail:
          "OAuth 2.0 / mTLS authentication for all API endpoints; rate limiting and anomaly detection operational",
        risk: "Low",
      },
      {
        control: "Disaster Recovery for Digital Assets",
        status: "gap",
        score: 35,
        detail:
          "No tested recovery procedures for private key material; geographic key distribution backup not validated",
        risk: "Critical",
      },
      {
        control: "Smart Contract Audit Readiness",
        status: "gap",
        score: 28,
        detail:
          "No formal smart contract security audit program; no relationship with certified audit firms (Trail of Bits, OpenZeppelin)",
        risk: "Critical",
      },
    ],
    technologyRiskHeatmap: {
      critical: ["Disaster Recovery", "Smart Contract Auditing"],
      high: ["Third-Party Blockchain Vendors"],
      medium: ["API Rate Limiting Thresholds"],
      low: ["Key Management", "Cloud Security", "API Authentication"],
    },
    assessmentHash: generateHash(64),
  };
}

function generateStep7Data(sessionId: string, selectedService: string) {
  const documents = [
    {
      name: "Board Memo - Digital Asset Strategy",
      size: "3.2 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Risk Appetite Statement Addendum",
      size: "1.8 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "New Product/Service Approval Package",
      size: "5.7 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Regulatory Communication Plan",
      size: "2.1 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Implementation Timeline (90/180/365-Day)",
      size: "4.3 MB",
      format: "XLSX",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Budget Impact Analysis",
      size: "3.6 MB",
      format: "XLSX",
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Go/No-Go Recommendation Report",
      size: "6.4 MB",
      format: "PDF",
      checksum: generateHash(32),
      status: "Generated",
    },
  ];

  const timeline = {
    phase1_90day: [
      "Complete BSA/AML gap remediation (blockchain analytics deployment)",
      "Finalize vendor selection for custody infrastructure",
      "Submit OCC non-objection letter with activity notification",
      "Establish digital asset risk committee with board oversight",
    ],
    phase2_180day: [
      "Launch pilot program with limited institutional clients",
      "Complete consumer compliance documentation",
      "Implement Travel Rule messaging infrastructure",
      "Conduct first OCC supervisory examination preparation",
    ],
    phase3_365day: [
      "Full production launch of " + selectedService,
      "Achieve target AUM/AUC milestones",
      "Complete annual BSA/AML independent testing",
      "Board review of digital asset strategy performance",
    ],
  };

  return {
    packageId: `BCI-PKG-${Date.now().toString(36).toUpperCase()}`,
    readinessScore: 73,
    goNoGoRecommendation: "Conditional Go - Proceed with Remediation Plan",
    documents,
    implementationTimeline: timeline,
    budgetImpact: {
      year1Investment: "$8.2M",
      year1OperatingCost: "$4.7M",
      year1ProjectedRevenue: "$6.5M",
      breakEvenTimeline: "18-22 months",
      threeyearROI: "142%",
    },
    identifiedGaps: 5,
    criticalGaps: [
      {
        gap: "BSA/AML blockchain monitoring not deployed",
        severity: "Critical",
        remediation: "Deploy Chainalysis Reactor + KYT within 60 days",
      },
      {
        gap: "Disaster recovery for private keys untested",
        severity: "Critical",
        remediation: "Implement and test geographic key backup within 90 days",
      },
      {
        gap: "Smart contract audit program absent",
        severity: "High",
        remediation: "Engage Trail of Bits or equivalent; complete initial audit within 120 days",
      },
      {
        gap: "Reg E error resolution undefined for crypto",
        severity: "High",
        remediation: "Develop crypto-specific error resolution procedures within 90 days",
      },
      {
        gap: "Vendor risk management for blockchain providers incomplete",
        severity: "Medium",
        remediation: "Complete OCC-compliant third-party risk assessments within 180 days",
      },
    ],
    evidenceHash: generateHash(64),
    merkleRoot: generateHash(64),
    issuedAt: new Date().toISOString(),
    validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    signatureAlgorithm: "ECDSA-secp256k1",
    digitalSignature: generateHash(128),
  };
}

export default function BankCryptoIntegrationDemo() {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    selectedService: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
    readinessScore: null,
    createdAt: null,
    updatedAt: null,
    evidenceHash: null,
    merkleRoot: null,
  });

  const [selectedService, setSelectedService] = useState<string>("");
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
      selectedService: null,
      currentStep: 0,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
      readinessScore: null,
      createdAt: null,
      updatedAt: null,
      evidenceHash: null,
      merkleRoot: null,
    });
    setSelectedService("");
    setIsProcessing(false);
    toast({ title: "Demo Reset", description: "The demo has been reset to its initial state." });
  };

  const startDemo = async () => {
    if (!selectedService) {
      toast({
        title: "Selection Required",
        description: "Please select a crypto service to begin the",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    updateStep(1, { status: "in_progress" });

    await simulateDelay();

    const sessionId = generateSessionId();
    const now = new Date().toISOString();
    const stepData = generateStep1Data(selectedService);

    setDemoState((prev) => ({
      ...prev,
      sessionId,
      selectedService,
      currentStep: 1,
      createdAt: now,
      updatedAt: now,
      evidenceHash: generateHash(64),
    }));

    updateStep(1, { status: "completed", data: stepData });
    setIsProcessing(false);
    toast({
      title: "Service Scope Configured",
      description: `${selectedService}selected as primary service line`,
    });
  };

  const runNextStep = async () => {
    const nextStep = demoState.currentStep + 1;
    if (nextStep > 7 || isProcessing) return;

    setIsProcessing(true);
    updateStep(nextStep, { status: "in_progress" });

    await simulateDelay();

    let stepData: any = null;
    const now = new Date().toISOString();

    switch (nextStep) {
      case 2:
        stepData = generateStep2Data(demoState.selectedService || "Digital Asset Custody");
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
          demoState.sessionId || "",
          demoState.selectedService || "Digital Asset Custody",
        );
        break;
    }

    setDemoState((prev) => ({
      ...prev,
      currentStep: nextStep,
      updatedAt: now,
      evidenceHash: generateHash(64),
      merkleRoot: nextStep >= 6 ? generateHash(64) : prev.merkleRoot,
      readinessScore: nextStep === 7 ? 73 : prev.readinessScore,
    }));

    updateStep(nextStep, { status: "completed", data: stepData });
    setIsProcessing(false);

    toast({
      title: `Step ${nextStep} Complete`,
      description: `${DEMO_STEPS[nextStep - 1].name}finished successfully`,
    });
  };

  const handleDownloadPackage = () => {
    const pkgData = demoState.steps[6]?.data;
    if (!pkgData) return;
    const blob = new Blob([JSON.stringify(pkgData, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `board-governance-package-${pkgData.packageId}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    toast({ title: "Board Package Downloaded", description: "Board governance package saved." });
  };

  const handleExportAssessment = () => {
    const allData = {
      session: {
        sessionId: demoState.sessionId,
        selectedService: demoState.selectedService,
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
    a.download = `bank-crypto-assessment-${demoState.sessionId}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    toast({ title: "Assessment Exported", description: "Full assessment package downloaded." });
  };

  const progressValue = (demoState.steps.filter((s) => s.status === "completed").length / 7) * 100;
  const isComplete = demoState.currentStep === 7 && demoState.steps[6]?.status === "completed";

  const renderStepContent = () => {
    if (demoState.currentStep === 0) {
      return (
        <Card className="border-dashed border-2 border-zinc-700 bg-zinc-900/50">
          {" "}
          <CardContent className="flex flex-col items-center justify-center py-12 gap-6">
            {" "}
            <div className="h-16 w-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
              {" "}
              <Building2 className="h-8 w-8 text-emerald-400" />{" "}
            </div>{" "}
            <div className="text-center space-y-2">
              {" "}
              <h3 className="text-lg font-semibold">Select Crypto Service Scope</h3>{" "}
              <p className="text-sm text-muted-foreground max-w-md">
                Choose the primary digital asset service your
              </p>{" "}
            </div>{" "}
            <div className="w-full max-w-sm space-y-2">
              {" "}
              <label className="text-xs font-medium text-muted-foreground">
                Primary Service Line
              </label>{" "}
              <Select
                value={selectedService}
                onValueChange={setSelectedService}
                data-testid="select-service"
              >
                {" "}
                <SelectTrigger data-testid="select-service-trigger">
                  {" "}
                  <SelectValue placeholder="Select crypto service" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  {SERVICE_OPTIONS.map((svc) => (
                    <SelectItem key={svc} value={svc}>
                      {svc}
                    </SelectItem>
                  ))}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Button
              onClick={startDemo}
              disabled={!selectedService || isProcessing}
              data-testid="button-start-demo"
            >
              {" "}
              {isProcessing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Building2 className="h-4 w-4 mr-2" />
              )}
              Begin Integration Assessment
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
      case 1: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <Briefcase className="h-4 w-4 text-emerald-400" /> Service Scope Matrix
              </CardTitle>{" "}
              <CardDescription>Primary service line configuration</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-sm font-bold text-emerald-400">
                    {data.regulatoryComplexityRating}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Complexity</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-sm font-bold text-blue-400">
                    {data.implementationTimeline}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Timeline</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-sm font-bold text-amber-400">{data.requiredFTEs}</p>{" "}
                  <p className="text-xs text-muted-foreground">FTEs Required</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-sm font-bold text-purple-400">{data.capitalInvestment}</p>{" "}
                  <p className="text-xs text-muted-foreground">Investment</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Target Customer Segments
                </p>{" "}
                <div className="flex flex-wrap gap-1.5">
                  {" "}
                  {data.targetCustomerSegments.map((seg: string) => (
                    <Badge key={seg} variant="secondary" className="text-xs">
                      {seg}
                    </Badge>
                  ))}
                </div>{" "}
              </div>{" "}
              <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <div className="flex items-center justify-between gap-2">
                  {" "}
                  <span className="text-sm font-medium">Estimated Revenue Impact</span>{" "}
                  <span className="text-sm font-mono text-emerald-400">
                    {data.estimatedRevenueImpact}
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <CodeBlock data={data} title="service_scope.json" />{" "}
            </CardContent>{" "}
          </Card>
        );
      }

      case 2: {
        const data = currentStepData.data;
        return (
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2 text-base">
                {" "}
                <FileText className="h-4 w-4 text-emerald-400" /> Permissible Activity Matrix
              </CardTitle>{" "}
              <CardDescription>OCC regulatory mapping</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="space-y-2">
                {" "}
                {data.permissibleActivityMatrix.map((activity: any) => (
                  <div
                    key={activity.activity}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-2"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <span className="text-sm font-medium">{activity.activity}</span>{" "}
                      <Badge
                        variant="outline"
                        className={`shrink-0 ${
                          activity.occStatus === "Green"
                            ? "text-emerald-400 border-emerald-500/30"
                            : activity.occStatus === "Yellow"
                              ? "text-yellow-400 border-yellow-500/30"
                              : "text-red-400 border-red-500/30"
                        }`}
                      >
                        {" "}
                        {activity.occStatus}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-muted-foreground">
                      {" "}
                      <span>BSA/AML: {activity.bsaAml}</span> <span>Reg E: {activity.regE}</span>{" "}
                      <span>UDAAP: {activity.udaap}</span>{" "}
                      <span>State: {activity.stateLicensing}</span>{" "}
                    </div>{" "}
                    <div className="flex flex-wrap gap-1">
                      {" "}
                      {activity.interpretiveLetters.map((il: string) => (
                        <Badge key={il} variant="secondary" className="text-xs">
                          {il}
                        </Badge>
                      ))}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  OCC Interpretive Letter Reference
                </p>{" "}
                {data.regulatoryReferences.map((ref: any) => (
                  <div
                    key={ref.ref}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-zinc-900/50 border border-zinc-800"
                  >
                    {" "}
                    <div className="flex items-center gap-3 min-w-0">
                      {" "}
                      <Badge
                        variant="outline"
                        className="shrink-0 text-emerald-400 border-emerald-500/30"
                      >
                        {ref.ref}
                      </Badge>{" "}
                      <div className="min-w-0">
                        {" "}
                        <p className="text-sm truncate">{ref.title}</p>{" "}
                        <p className="text-xs text-muted-foreground">{ref.year}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Badge variant="secondary" className="text-emerald-400 shrink-0">
                      {ref.status}
                    </Badge>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  safetyAndSoundnessGuidance: data.safetyAndSoundnessGuidance,
                  occDistrict: data.occDistrict,
                  supervisoryExaminer: data.supervisoryExaminer,
                  assessmentHash: data.assessmentHash,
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
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> BSA/AML Gap Analysis
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">Overall Compliance Score</span>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Progress value={data.overallComplianceScore} className="w-24 h-2" />{" "}
                  <span className="text-sm font-mono text-red-400">
                    {data.overallComplianceScore}%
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
                        {control.status === "compliant" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : control.status === "partial" ? (
                          <AlertTriangle className="h-4 w-4 text-yellow-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-400" />
                        )}
                        <span className="text-sm font-medium">{control.control}</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 shrink-0">
                        {" "}
                        <Badge
                          variant="outline"
                          className={`${
                            control.priority === "Critical"
                              ? "text-red-400 border-red-500/30"
                              : control.priority === "High"
                                ? "text-amber-400 border-amber-500/30"
                                : "text-emerald-400 border-emerald-500/30"
                          }`}
                        >
                          {" "}
                          {control.priority}
                        </Badge>{" "}
                        <Badge
                          variant="outline"
                          className={`${
                            control.status === "compliant"
                              ? "text-emerald-400 border-emerald-500/30"
                              : control.status === "partial"
                                ? "text-yellow-400 border-yellow-500/30"
                                : "text-red-400 border-red-500/30"
                          }`}
                        >
                          {" "}
                          {control.score}%
                        </Badge>{" "}
                      </div>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{control.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Remediation Priorities
                </p>{" "}
                {data.remediationPriorities.map((item: any) => (
                  <div
                    key={item.priority}
                    className="flex items-start gap-3 p-2 rounded-md bg-amber-500/5 border border-amber-500/20"
                  >
                    {" "}
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold shrink-0 mt-0.5">
                      {" "}
                      {item.priority}
                    </div>{" "}
                    <div className="min-w-0">
                      {" "}
                      <p className="text-sm">{item.action}</p>{" "}
                      <p className="text-xs text-muted-foreground">
                        {item.timeline} | {item.cost}
                      </p>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  overallComplianceScore: data.overallComplianceScore,
                  assessmentHash: data.assessmentHash,
                  framework: data.framework,
                }}
                title="bsa_aml_gap_analysis.json"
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
                <Scale className="h-4 w-4 text-emerald-400" /> Capital Adequacy Assessment
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-emerald-400">
                    {data.currentCapitalPosition.cet1Ratio}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">CET1 Ratio</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-blue-400">
                    {data.currentCapitalPosition.tier1CapitalRatio}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Tier 1 Capital</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-purple-400">
                    {data.currentCapitalPosition.totalCapitalRatio}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Total Capital</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-amber-400">
                    {data.currentCapitalPosition.leverageRatio}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Leverage Ratio</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Stress Test Scenarios
                </p>{" "}
                {data.stressTestScenarios.map((scenario: any) => (
                  <div
                    key={scenario.scenario}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-2"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {scenario.result === "Pass" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-400" />
                        )}
                        <span className="text-sm font-medium">{scenario.scenario}</span>{" "}
                      </div>{" "}
                      <Badge
                        variant="outline"
                        className={`${
                          scenario.result === "Pass"
                            ? "text-emerald-400 border-emerald-500/30"
                            : "text-red-400 border-red-500/30"
                        }`}
                      >
                        {" "}
                        {scenario.result}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{scenario.description}</p>{" "}
                    <div className="grid grid-cols-3 gap-2 pl-6 text-xs">
                      {" "}
                      <div>
                        {" "}
                        <span className="text-muted-foreground">CET1 Impact: </span>{" "}
                        <span className="text-red-400 font-mono">
                          {scenario.projectedCet1Impact}
                        </span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <span className="text-muted-foreground">Resulting: </span>{" "}
                        <span className="text-emerald-400 font-mono">
                          {scenario.resultingCet1}
                        </span>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <span className="text-muted-foreground">Surplus: </span>{" "}
                        <span className="text-blue-400 font-mono">
                          {scenario.capitalSurplus}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="p-3 rounded-md bg-amber-500/5 border border-amber-500/20">
                {" "}
                <div className="flex items-start gap-2">
                  {" "}
                  <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-medium text-amber-200">{data.recommendation}</p>{" "}
                    <p className="text-xs text-muted-foreground mt-1">
                      {data.additionalBufferNeeded}
                    </p>{" "}
                    <p className="text-xs text-muted-foreground">{data.rationale}</p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <CodeBlock
                data={{
                  cet1Ratio: data.currentCapitalPosition.cet1Ratio,
                  recommendation: data.recommendation,
                  additionalBuffer: data.additionalBufferNeeded,
                  assessmentHash: data.assessmentHash,
                }}
                title="capital_adequacy.json"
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
                <Users className="h-4 w-4 text-emerald-400" /> Consumer Compliance Review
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
                {data.checklist.map((item: any) => (
                  <div
                    key={item.item}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {item.status === "compliant" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : item.status === "warning" ? (
                          <AlertTriangle className="h-4 w-4 text-yellow-400" />
                        ) : item.status === "gap" ? (
                          <XCircle className="h-4 w-4 text-red-400" />
                        ) : (
                          <Lock className="h-4 w-4 text-zinc-500" />
                        )}
                        <span className="text-sm font-medium">{item.item}</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 shrink-0">
                        {" "}
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            item.status === "compliant"
                              ? "text-emerald-400 border-emerald-500/30"
                              : item.status === "warning"
                                ? "text-yellow-400 border-yellow-500/30"
                                : item.status === "gap"
                                  ? "text-red-400 border-red-500/30"
                                  : "text-zinc-500 border-zinc-700"
                          }`}
                        >
                          {" "}
                          {item.status === "na" ? "N/A" : `${item.score}%`}
                        </Badge>{" "}
                      </div>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{item.detail}</p>{" "}
                    <p className="text-xs text-zinc-500 pl-6 font-mono">{item.regulation}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  overallScore: data.overallScore,
                  framework: data.framework,
                  assessmentHash: data.assessmentHash,
                }}
                title="consumer_compliance.json"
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
                <Cpu className="h-4 w-4 text-emerald-400" /> Technology Risk Assessment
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
                        {control.status === "compliant" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : control.status === "warning" ? (
                          <AlertTriangle className="h-4 w-4 text-yellow-400" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-400" />
                        )}
                        <span className="text-sm font-medium">{control.control}</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 shrink-0">
                        {" "}
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            control.risk === "Low"
                              ? "text-emerald-400 border-emerald-500/30"
                              : control.risk === "Medium-High"
                                ? "text-amber-400 border-amber-500/30"
                                : "text-red-400 border-red-500/30"
                          }`}
                        >
                          {" "}
                          {control.risk}
                        </Badge>{" "}
                        <Badge
                          variant="outline"
                          className={`${
                            control.status === "compliant"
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
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{control.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Technology Risk Heatmap
                </p>{" "}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {" "}
                  <div className="p-3 rounded-md bg-red-500/5 border border-red-500/20 space-y-1">
                    {" "}
                    <p className="text-xs font-medium text-red-400 uppercase tracking-wider">
                      Critical
                    </p>{" "}
                    {data.technologyRiskHeatmap.critical.map((item: string) => (
                      <p
                        key={item}
                        className="text-xs text-muted-foreground flex items-start gap-1.5"
                      >
                        {" "}
                        <span className="text-red-500 mt-0.5">--</span> {item}
                      </p>
                    ))}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-amber-500/5 border border-amber-500/20 space-y-1">
                    {" "}
                    <p className="text-xs font-medium text-amber-400 uppercase tracking-wider">
                      High
                    </p>{" "}
                    {data.technologyRiskHeatmap.high.map((item: string) => (
                      <p
                        key={item}
                        className="text-xs text-muted-foreground flex items-start gap-1.5"
                      >
                        {" "}
                        <span className="text-amber-500 mt-0.5">--</span> {item}
                      </p>
                    ))}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-yellow-500/5 border border-yellow-500/20 space-y-1">
                    {" "}
                    <p className="text-xs font-medium text-yellow-400 uppercase tracking-wider">
                      Medium
                    </p>{" "}
                    {data.technologyRiskHeatmap.medium.map((item: string) => (
                      <p
                        key={item}
                        className="text-xs text-muted-foreground flex items-start gap-1.5"
                      >
                        {" "}
                        <span className="text-yellow-500 mt-0.5">--</span> {item}
                      </p>
                    ))}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-emerald-500/5 border border-emerald-500/20 space-y-1">
                    {" "}
                    <p className="text-xs font-medium text-emerald-400 uppercase tracking-wider">
                      Low
                    </p>{" "}
                    {data.technologyRiskHeatmap.low.map((item: string) => (
                      <p
                        key={item}
                        className="text-xs text-muted-foreground flex items-start gap-1.5"
                      >
                        {" "}
                        <span className="text-emerald-500 mt-0.5">--</span> {item}
                      </p>
                    ))}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <CodeBlock
                data={{
                  overallScore: data.overallScore,
                  framework: data.framework,
                  assessmentHash: data.assessmentHash,
                }}
                title="technology_risk.json"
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
                <Package className="h-4 w-4 text-emerald-400" /> Board Governance Package
              </CardTitle>{" "}
              <CardDescription>Package ID: {data.packageId}</CardDescription>{" "}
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
                  <p className="text-2xl font-bold text-blue-400">{data.documents.length}</p>{" "}
                  <p className="text-xs text-muted-foreground">Documents</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-amber-400">{data.identifiedGaps}</p>{" "}
                  <p className="text-xs text-muted-foreground">Gaps Found</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-purple-400">
                    {data.budgetImpact.threeyearROI}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">3-Year ROI</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="p-3 rounded-md bg-emerald-500/5 border border-emerald-500/20">
                {" "}
                <div className="flex items-start gap-2">
                  {" "}
                  <Award className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />{" "}
                  <div>
                    {" "}
                    <p className="text-sm font-medium text-emerald-200">
                      {data.goNoGoRecommendation}
                    </p>{" "}
                    <p className="text-xs text-muted-foreground mt-1">
                      Break-even: {data.budgetImpact.breakEvenTimeline} | Year 1 Investment:{" "}
                      {data.budgetImpact.year1Investment}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Generated Documents
                </p>{" "}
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
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Critical Gaps & Remediation
                </p>{" "}
                {data.criticalGaps.map((gap: any, i: number) => (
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
                        className={`shrink-0 ${
                          gap.severity === "Critical"
                            ? "text-red-400 border-red-500/30"
                            : gap.severity === "High"
                              ? "text-amber-400 border-amber-500/30"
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
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Implementation Timeline
                </p>{" "}
                <div className="space-y-2">
                  {" "}
                  <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1">
                    {" "}
                    <p className="text-xs font-medium text-blue-400">Phase 1: 0-90 Days</p>{" "}
                    {data.implementationTimeline.phase1_90day.map((item: string, i: number) => (
                      <p key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        {" "}
                        <span className="text-zinc-600 mt-0.5">--</span> {item}
                      </p>
                    ))}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1">
                    {" "}
                    <p className="text-xs font-medium text-purple-400">Phase 2: 90-180 Days</p>{" "}
                    {data.implementationTimeline.phase2_180day.map((item: string, i: number) => (
                      <p key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        {" "}
                        <span className="text-zinc-600 mt-0.5">--</span> {item}
                      </p>
                    ))}
                  </div>{" "}
                  <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1">
                    {" "}
                    <p className="text-xs font-medium text-emerald-400">
                      Phase 3: 180-365 Days
                    </p>{" "}
                    {data.implementationTimeline.phase3_365day.map((item: string, i: number) => (
                      <p key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        {" "}
                        <span className="text-zinc-600 mt-0.5">--</span> {item}
                      </p>
                    ))}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
              <CodeBlock
                data={{
                  packageId: data.packageId,
                  readinessScore: data.readinessScore,
                  goNoGoRecommendation: data.goNoGoRecommendation,
                  evidenceHash: data.evidenceHash,
                  merkleRoot: data.merkleRoot,
                  issuedAt: data.issuedAt,
                  validUntil: data.validUntil,
                  signatureAlgorithm: data.signatureAlgorithm,
                  digitalSignature: data.digitalSignature.substring(0, 64) + "...",
                }}
                title="board_governance_package.json"
              />{" "}
              <div className="flex flex-wrap gap-3 pt-2">
                {" "}
                <Button onClick={handleDownloadPackage} data-testid="button-download-package">
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Download Board Package
                </Button>{" "}
                <Button
                  variant="outline"
                  onClick={handleExportAssessment}
                  data-testid="button-export-assessment"
                >
                  {" "}
                  <Package className="h-4 w-4 mr-2" /> Export Assessment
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
                  Bank Crypto Integration Assessment
                </h1>{" "}
                <p className="text-sm text-muted-foreground">
                  readiness assessment for traditional banks adding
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
              {demoState.currentStep > 0 && demoState.currentStep < 7 && (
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
