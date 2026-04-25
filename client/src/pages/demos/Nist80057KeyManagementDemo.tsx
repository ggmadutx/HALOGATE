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
  Key,
  Shield,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Terminal,
  Hash,
  Clock,
  Lock,
  RefreshCw,
  Download,
  Database,
  Server,
  FileCheck,
  Zap,
  Settings,
  HardDrive,
  RotateCcw,
  ShieldCheck,
  Archive,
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
  institutionType: string | null;
  currentStep: number;
  steps: DemoStep[];
  complianceScore: number | null;
  createdAt: string | null;
  updatedAt: string | null;
  evidenceHash: string | null;
  merkleRoot: string | null;
}

const DEMO_STEPS: DemoStep[] = [
  {
    step: 1,
    name: "Key Inventory Assessment",
    status: "pending",
    description: "Discover and catalog all cryptographic keys",
  },
  {
    step: 2,
    name: "Algorithm Strength Validation",
    status: "pending",
    description: "Validate against NIST SP 800-57 baselines",
  },
  {
    step: 3,
    name: "Key Lifecycle Mapping",
    status: "pending",
    description: "Map lifecycle stages per NIST 800-57",
  },
  {
    step: 4,
    name: "HSM/Storage Evaluation",
    status: "pending",
    description: "Evaluate key storage infrastructure",
  },
  {
    step: 5,
    name: "Key Rotation Policy Check",
    status: "pending",
    description: "Verify cryptoperiod compliance",
  },
  {
    step: 6,
    name: "Disaster Recovery Verification",
    status: "pending",
    description: "Validate DR procedures for key material",
  },
  {
    step: 7,
    name: "Audit Evidence Package",
    status: "pending",
    description: "Compile evidence index and artifacts",
  },
  {
    step: 8,
    name: "Compliance Certificate",
    status: "pending",
    description: "Final compliance attestation",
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
  return `nist-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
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
      return <Database className="h-4 w-4" />;
    case 2:
      return <ShieldCheck className="h-4 w-4" />;
    case 3:
      return <RotateCcw className="h-4 w-4" />;
    case 4:
      return <HardDrive className="h-4 w-4" />;
    case 5:
      return <Settings className="h-4 w-4" />;
    case 6:
      return <Server className="h-4 w-4" />;
    case 7:
      return <FileCheck className="h-4 w-4" />;
    case 8:
      return <Shield className="h-4 w-4" />;
    default:
      return null;
  }
}

function generateStep1Data(institutionType: string) {
  const keyInventory = [
    {
      group: "Symmetric Encryption Keys",
      algorithm: "AES-256",
      count: 847,
      owner: "Infrastructure Team",
      classification: "Critical",
    },
    {
      group: "Asymmetric Signing Keys",
      algorithm: "RSA-4096",
      count: 234,
      owner: "PKI Operations",
      classification: "Critical",
    },
    {
      group: "Blockchain Custody Keys",
      algorithm: "ECDSA secp256k1",
      count: 1203,
      owner: "Digital Asset Operations",
      classification: "Critical",
    },
    {
      group: "TLS Certificates",
      algorithm: "RSA-2048",
      count: 89,
      owner: "Network Security",
      classification: "High",
    },
    {
      group: "API Authentication Keys",
      algorithm: "HMAC-SHA256",
      count: 456,
      owner: "Application Security",
      classification: "High",
    },
    {
      group: "Database Encryption Keys",
      algorithm: "AES-256-GCM",
      count: 34,
      owner: "Data Engineering",
      classification: "Critical",
    },
    {
      group: "Backup Encryption Keys",
      algorithm: "AES-256",
      count: 12,
      owner: "Disaster Recovery Team",
      classification: "Critical",
    },
    {
      group: "Code Signing Keys",
      algorithm: "RSA-4096",
      count: 8,
      owner: "DevSecOps",
      classification: "High",
    },
    {
      group: "HSM Master Keys",
      algorithm: "AES-256",
      count: 4,
      owner: "CISO Office",
      classification: "Critical",
    },
    {
      group: "Key Encryption Keys",
      algorithm: "AES-256",
      count: 16,
      owner: "Key Management Team",
      classification: "Critical",
    },
    {
      group: "Session Keys",
      algorithm: "AES-128",
      count: 23456,
      owner: "Application Security",
      classification: "Medium",
    },
    {
      group: "Token Signing Keys",
      algorithm: "EdDSA",
      count: 67,
      owner: "Identity & Access",
      classification: "High",
    },
  ];

  return {
    institutionType,
    scanTimestamp: new Date().toISOString(),
    keyInventory,
    totalKeys: 26426,
    keyGroups: 12,
    ownershipCoverage: 94,
    unassignedKeys: 1586,
    discoveryMethod:
      "Automated HSM enumeration + network key scanner + certificate transparency logs",
    assessmentHash: generateHash(64),
  };
}

function generateStep2Data() {
  const algorithms = [
    {
      algorithm: "AES-256",
      status: "Approved",
      bitStrength: 256,
      quantumTimeline: "2030+",
      notes: "NIST approved symmetric cipher, quantum-safe through projected timeline",
      flag: false,
    },
    {
      algorithm: "RSA-4096",
      status: "Approved",
      bitStrength: 4096,
      quantumTimeline: "Migrate by 2030",
      notes: "Sufficient key length through 2030; PQC migration planning recommended",
      flag: false,
    },
    {
      algorithm: "ECDSA secp256k1",
      status: "Approved",
      bitStrength: 256,
      quantumTimeline: "PQC Migration Needed",
      notes:
        "Approved for blockchain operations; migration plan needed for post-quantum cryptography",
      flag: true,
    },
    {
      algorithm: "RSA-2048",
      status: "Deprecation Warning",
      bitStrength: 2048,
      quantumTimeline: "Migrate by 2030",
      notes:
        "Below recommended minimum for new deployments; schedule migration to RSA-3072+ or PQC",
      flag: true,
    },
    {
      algorithm: "AES-128",
      status: "Approved",
      bitStrength: 128,
      quantumTimeline: "2030+",
      notes: "Approved but recommend upgrade to AES-256 for defense-in-depth",
      flag: false,
    },
    {
      algorithm: "HMAC-SHA256",
      status: "Approved",
      bitStrength: 256,
      quantumTimeline: "2030+",
      notes: "NIST approved MAC algorithm, no action required",
      flag: false,
    },
    {
      algorithm: "EdDSA Ed25519",
      status: "Approved",
      bitStrength: 256,
      quantumTimeline: "PQC Migration Needed",
      notes: "Approved for digital signatures; monitor PQC standardization progress",
      flag: false,
    },
    {
      algorithm: "AES-256-GCM",
      status: "Approved",
      bitStrength: 256,
      quantumTimeline: "2030+",
      notes: "AEAD cipher, NIST recommended for authenticated encryption",
      flag: false,
    },
  ];

  return {
    framework: "NIST SP 800-57 Part 1 Rev 5 - Approved Algorithm Baselines",
    algorithms,
    itemsFlagged: 2,
    overallScore: 92,
    referenceStandard:
      "NIST SP 800-131A Rev. 2 - Transitioning the Use of Cryptographic Algorithms",
    assessmentHash: generateHash(64),
  };
}

function generateStep3Data() {
  const lifecycleStages = [
    {
      stage: "Pre-activation",
      status: "compliant",
      detail:
        "Key generation ceremonies documented; dual-control enforced for all critical key material",
      icon: "check",
    },
    {
      stage: "Active",
      status: "compliant",
      detail:
        "Active key usage monitoring in place; cryptoperiod tracking automated via KMS orchestrator",
      icon: "check",
    },
    {
      stage: "Suspended",
      status: "partial",
      detail:
        "Missing suspension procedures for 3 key types: API authentication keys, session keys, token signing keys",
      icon: "warning",
    },
    {
      stage: "Deactivated",
      status: "compliant",
      detail:
        "Deactivation workflows enforced through automated KMS; audit trail maintained for all transitions",
      icon: "check",
    },
    {
      stage: "Compromised",
      status: "compliant",
      detail:
        "Incident response playbook tested; emergency key revocation achievable within 15 minutes",
      icon: "check",
    },
    {
      stage: "Destroyed",
      status: "warning",
      detail:
        "No zeroization verification for 2 key types: backup encryption keys and cold storage keys",
      icon: "warning",
    },
    {
      stage: "Archived",
      status: "partial",
      detail:
        "Archive retention policies unclear for blockchain custody keys and code signing keys",
      icon: "warning",
    },
  ];

  return {
    framework: "NIST SP 800-57 Part 1 Rev 5 - Key Management Lifecycle",
    lifecycleStages,
    overallScore: 81,
    compliantStages: 4,
    partialStages: 2,
    warningStages: 1,
    lifecycleFlow:
      "Pre-activation -> Active -> [Suspended] -> Deactivated -> Destroyed | Archived | Compromised",
    assessmentHash: generateHash(64),
  };
}

function generateStep4Data() {
  const storageEvaluations = [
    {
      name: "Primary HSM",
      model: "Thales Luna Network HSM 7",
      fipsLevel: "FIPS 140-2 Level 3",
      status: "compliant",
      detail: "Production key storage; tamper-evident logging enabled; firmware version current",
    },
    {
      name: "Backup HSM",
      model: "Entrust nShield Connect XC",
      fipsLevel: "FIPS 140-2 Level 3",
      status: "compliant",
      detail:
        "Disaster recovery key storage; synchronized replication with primary; last sync: 2 hours ago",
    },
    {
      name: "Cloud KMS",
      model: "AWS KMS",
      fipsLevel: "FIPS 140-2 Level 2",
      status: "warning",
      detail:
        "Level 2 insufficient for custody keys; recommend migration to CloudHSM (Level 3) for critical material",
    },
    {
      name: "Cold Storage",
      model: "Air-gapped HSM",
      fipsLevel: "FIPS 140-2 Level 4",
      status: "compliant",
      detail:
        "Highest security for master keys and root CA; physical access requires dual-control authorization",
    },
    {
      name: "Software Keystores",
      model: "PKCS#11",
      fipsLevel: "N/A",
      status: "partial",
      detail:
        "Software keystores need hardening; recommend migration to HSM-backed PKCS#11 providers",
    },
  ];

  return {
    framework: "NIST SP 800-57 Part 2 Rev 1 - Key Management Organization",
    storageEvaluations,
    mOfNPolicy: {
      configured: "3-of-5",
      scope: "HSM master keys and root CA keys",
      status: "compliant",
    },
    accessControl: {
      method: "RBAC with MFA",
      status: "compliant",
      detail: "Role-based access with hardware token MFA for all HSM operations",
    },
    overallScore: 87,
    assessmentHash: generateHash(64),
  };
}

function generateStep5Data() {
  const rotationPolicies = [
    {
      keyType: "Symmetric Encryption Keys",
      maxCryptoperiod: "1 year",
      status: "compliant",
      detail:
        "Auto-rotation enabled via KMS orchestrator; last rotation completed across all instances",
      autoRotation: true,
    },
    {
      keyType: "TLS Certificates",
      maxCryptoperiod: "398 days",
      status: "compliant",
      detail: "ACME-automated certificate lifecycle; 30-day pre-expiry renewal triggered",
      autoRotation: true,
    },
    {
      keyType: "Blockchain Custody Keys",
      maxCryptoperiod: "Event-driven",
      status: "compliant",
      detail:
        "Rotation triggered by security events, personnel changes, or threshold signing updates",
      autoRotation: false,
    },
    {
      keyType: "API Authentication Keys",
      maxCryptoperiod: "90 days",
      status: "warning",
      detail: "12 API keys overdue for rotation; oldest key is 127 days past cryptoperiod expiry",
      autoRotation: true,
    },
    {
      keyType: "HSM Master Keys",
      maxCryptoperiod: "2 years",
      status: "compliant",
      detail: "Biannual rotation ceremony; next scheduled rotation: 2026-08-15",
      autoRotation: false,
    },
    {
      keyType: "Session Keys",
      maxCryptoperiod: "24 hours",
      status: "compliant",
      detail: "Ephemeral session keys with automatic expiry; no manual intervention required",
      autoRotation: true,
    },
    {
      keyType: "Code Signing Keys",
      maxCryptoperiod: "3 years",
      status: "compliant",
      detail: "Long-lived signing keys with timestamping; revocation procedures documented",
      autoRotation: false,
    },
  ];

  return {
    framework: "NIST SP 800-57 Part 1 Rev 5 - Cryptoperiod Recommendations",
    rotationPolicies,
    exceptionsCount: 12,
    autoRotationCoverage: 89,
    overallScore: 85,
    overdueKeys: [
      { keyId: "api-auth-0x3a7f", daysOverdue: 127, owner: "Payment Gateway Team" },
      { keyId: "api-auth-0x8b2c", daysOverdue: 94, owner: "Partner Integration Team" },
      { keyId: "api-auth-0x1d4e", daysOverdue: 67, owner: "Mobile API Team" },
    ],
    assessmentHash: generateHash(64),
  };
}

function generateStep6Data() {
  const drEvaluations = [
    {
      area: "Key Backup Procedures",
      status: "compliant",
      detail:
        "Tested quarterly with full key material restoration; last successful test: 18 days ago",
      frequency: "Quarterly",
    },
    {
      area: "Geographic Distribution",
      status: "compliant",
      detail: "Key material replicated across 3 geographic regions: US-East, US-West, EU-Frankfurt",
      frequency: "Continuous",
    },
    {
      area: "Recovery Time Objective",
      status: "compliant",
      detail: "4-hour RTO achieved in last DR test; automated failover procedures validated",
      frequency: "Semi-annual",
    },
    {
      area: "Key Escrow Procedures",
      status: "compliant",
      detail: "Dual-control key escrow with split knowledge; escrow agents verified quarterly",
      frequency: "Quarterly",
    },
    {
      area: "Backup Integrity Verification",
      status: "compliant",
      detail:
        "Monthly SHA-256 checksums validated against primary key material; zero discrepancies",
      frequency: "Monthly",
    },
    {
      area: "Cross-Region Failover Test",
      status: "compliant",
      detail:
        "Last failover test completed 14 days ago; all critical key operations restored within SLA",
      frequency: "Monthly",
    },
    {
      area: "Air-Gap Backup Verification",
      status: "warning",
      detail:
        "Last physical verification 45 days ago; recommend monthly physical inspection of air-gapped media",
      frequency: "Monthly (overdue)",
    },
  ];

  return {
    framework: "NIST SP 800-57 Part 2 - Key Management Disaster Recovery",
    drEvaluations,
    drReadiness: 93,
    lastFullDRTest: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    backupLocations: ["us-east-1 (Primary)", "us-west-2 (Secondary)", "eu-central-1 (Tertiary)"],
    assessmentHash: generateHash(64),
  };
}

function generateStep7Data() {
  const evidenceItems = [
    {
      name: "Key Inventory Report",
      type: "Report",
      pages: 48,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Algorithm Assessment Report",
      type: "Report",
      pages: 12,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Lifecycle Compliance Matrix",
      type: "Matrix",
      pages: 8,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "HSM Configuration Audit",
      type: "Audit Log",
      pages: 22,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Rotation Policy Documentation",
      type: "Policy",
      pages: 15,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "DR Test Evidence",
      type: "Test Report",
      pages: 31,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Access Control Logs",
      type: "Log Export",
      entries: 156,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Change Management Records",
      type: "Records",
      entries: 89,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Incident Response Records",
      type: "Records",
      entries: 7,
      checksum: generateHash(32),
      status: "Generated",
    },
    {
      name: "Training Completion Records",
      type: "Records",
      entries: 34,
      checksum: generateHash(32),
      status: "Generated",
    },
  ];

  return {
    packageId: `NIST-AEP-${Date.now().toString(36).toUpperCase()}`,
    evidenceItems,
    totalPages: 136,
    totalEvidenceItems: 286,
    packageHash: generateHash(64),
    merkleRoot: generateHash(64),
    generatedAt: new Date().toISOString(),
    auditStandard: "NIST SP 800-57 Rev 5 / NIST SP 800-130 / NIST SP 800-152",
  };
}

function generateStep8Data(sessionId: string) {
  return {
    certificateId: `NIST-KM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    scores: {
      overall: 88,
      keyInventory: 94,
      algorithmStrength: 92,
      lifecycleManagement: 81,
      storageSecurity: 87,
      rotationCompliance: 85,
      drReadiness: 93,
    },
    gapsIdentified: 5,
    gapDetails: [
      {
        gap: "Missing key suspension procedures for 3 key types",
        severity: "Medium",
        remediation:
          "Document and implement suspension workflows for API, session, and token signing keys",
      },
      {
        gap: "No zeroization verification for backup and cold storage keys",
        severity: "Medium",
        remediation:
          "Implement NIST SP 800-88 Rev 1 compliant zeroization with verification certificates",
      },
      {
        gap: "12 API keys overdue for rotation",
        severity: "Medium",
        remediation:
          "Immediate rotation of overdue keys; enforce automated cryptoperiod enforcement",
      },
      {
        gap: "Cloud KMS at FIPS 140-2 Level 2 for custody keys",
        severity: "Low",
        remediation: "Migrate custody key operations to AWS CloudHSM (FIPS 140-2 Level 3)",
      },
      {
        gap: "Air-gap backup verification overdue",
        severity: "Low",
        remediation: "Schedule monthly physical verification of air-gapped key material",
      },
    ],
    remediationTimeline: 30,
    evidenceHash: generateHash(64),
    merkleRoot: generateHash(64),
    issuedAt: new Date().toISOString(),
    validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    sessionId,
    signatureAlgorithm: "ECDSA-secp256k1",
    digitalSignature: generateHash(128),
    auditFramework: "NIST SP 800-57 Part 1 Rev 5",
  };
}

export default function Nist80057KeyManagementDemo() {
  const [demoState, setDemoState] = useState<DemoState>({
    sessionId: null,
    institutionType: null,
    currentStep: 0,
    steps: DEMO_STEPS.map((s) => ({ ...s })),
    complianceScore: null,
    createdAt: null,
    updatedAt: null,
    evidenceHash: null,
    merkleRoot: null,
  });

  const [selectedInstitution, setSelectedInstitution] = useState<string>("");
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
      institutionType: null,
      currentStep: 0,
      steps: DEMO_STEPS.map((s) => ({ ...s })),
      complianceScore: null,
      createdAt: null,
      updatedAt: null,
      evidenceHash: null,
      merkleRoot: null,
    });
    setSelectedInstitution("");
    setIsProcessing(false);
    toast({ title: "Demo Reset", description: "The audit demo has been reset to its" });
  };

  const startDemo = async () => {
    if (!selectedInstitution) {
      toast({
        title: "Selection Required",
        description: "Please select an institution type to begin the",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    updateStep(1, { status: "in_progress" });

    await simulateDelay();

    const sessionId = generateSessionId();
    const now = new Date().toISOString();
    const stepData = generateStep1Data(selectedInstitution);

    setDemoState((prev) => ({
      ...prev,
      sessionId,
      institutionType: selectedInstitution,
      currentStep: 1,
      createdAt: now,
      updatedAt: now,
      evidenceHash: generateHash(64),
    }));

    updateStep(1, { status: "completed", data: stepData });
    setIsProcessing(false);
    toast({
      title: "Step 1 Complete",
      description: `Key inventory assessment completed for${selectedInstitution}`,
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
        stepData = generateStep2Data();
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
        stepData = generateStep7Data();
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
      complianceScore: nextStep === 8 ? 88 : prev.complianceScore,
    }));

    updateStep(nextStep, { status: "completed", data: stepData });
    setIsProcessing(false);

    toast({
      title: `Step ${nextStep} Complete`,
      description: `${DEMO_STEPS[nextStep - 1].name}finished successfully`,
    });
  };

  const handleDownloadAuditPack = () => {
    const certData = demoState.steps[7]?.data;
    if (!certData) return;
    const allData = {
      session: {
        sessionId: demoState.sessionId,
        institutionType: demoState.institutionType,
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
      complianceScore: demoState.complianceScore,
    };
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nist-800-57-audit-pack-${demoState.sessionId}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    toast({ title: "Audit Pack Downloaded", description: "Full NIST 800-57 audit package saved." });
  };

  const handleExportCertificate = () => {
    const certData = demoState.steps[7]?.data;
    if (!certData) return;
    const blob = new Blob([JSON.stringify(certData, null, 2)], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nist-compliance-certificate-${certData.certificateId}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    toast({
      title: "Certificate Exported",
      description: "NIST 800-57 compliance certificate saved.",
    });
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
              <Key className="h-8 w-8 text-emerald-400" />{" "}
            </div>{" "}
            <div className="text-center space-y-2">
              {" "}
              <h3 className="text-lg font-semibold">Configure Audit Profile</h3>{" "}
              <p className="text-sm text-muted-foreground max-w-md">
                Select your institution type to begin the
              </p>{" "}
            </div>{" "}
            <div className="w-full max-w-sm space-y-2">
              {" "}
              <label className="text-xs font-medium text-muted-foreground">
                Institution Type
              </label>{" "}
              <Select
                value={selectedInstitution}
                onValueChange={setSelectedInstitution}
                data-testid="select-institution-type"
              >
                {" "}
                <SelectTrigger data-testid="select-institution-type-trigger">
                  {" "}
                  <SelectValue placeholder="Select institution type" />{" "}
                </SelectTrigger>{" "}
                <SelectContent>
                  {" "}
                  <SelectItem value="National Bank">National Bank</SelectItem>{" "}
                  <SelectItem value="Digital Asset Custodian">Digital Asset Custodian</SelectItem>{" "}
                  <SelectItem value="Payment Processor">Payment Processor</SelectItem>{" "}
                  <SelectItem value="FinTech Platform">FinTech Platform</SelectItem>{" "}
                </SelectContent>{" "}
              </Select>{" "}
            </div>{" "}
            <Button
              onClick={startDemo}
              disabled={!selectedInstitution || isProcessing}
              data-testid="button-start-demo"
            >
              {" "}
              {isProcessing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Zap className="h-4 w-4 mr-2" />
              )}
              Begin Key Management Audit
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
                <Database className="h-4 w-4 text-emerald-400" /> Key Inventory Assessment
              </CardTitle>{" "}
              <CardDescription>
                Discovered {data.totalKeys.toLocaleString()} keys across {data.keyGroups} groups for{" "}
                {data.institutionType}
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-emerald-400">
                    {data.totalKeys.toLocaleString()}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Total Keys</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-blue-400">{data.keyGroups}</p>{" "}
                  <p className="text-xs text-muted-foreground">Key Groups</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-emerald-400">
                    {data.ownershipCoverage}%
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Ownership Coverage</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-amber-400">
                    {data.unassignedKeys.toLocaleString()}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Unassigned</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-1.5">
                {" "}
                {data.keyInventory.map((item: any) => (
                  <div
                    key={item.group}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-zinc-900/50 border border-zinc-800"
                  >
                    {" "}
                    <div className="flex items-center gap-2 min-w-0">
                      {" "}
                      <Key className="h-3.5 w-3.5 text-emerald-400 shrink-0" />{" "}
                      <div className="min-w-0">
                        {" "}
                        <p className="text-sm truncate">{item.group}</p>{" "}
                        <p className="text-xs text-muted-foreground">{item.owner}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-3 shrink-0">
                      {" "}
                      <Badge variant="outline" className="text-zinc-400 border-zinc-700">
                        {item.algorithm}
                      </Badge>{" "}
                      <span className="text-sm font-mono text-emerald-400 w-16 text-right">
                        {item.count.toLocaleString()}
                      </span>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  discoveryMethod: data.discoveryMethod,
                  totalKeys: data.totalKeys,
                  ownershipCoverage: `${data.ownershipCoverage}%`,
                  assessmentHash: data.assessmentHash,
                }}
                title="key_inventory.json"
              />{" "}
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
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Algorithm Strength Validation
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">Algorithm Compliance Score</span>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Progress value={data.overallScore} className="w-24 h-2" />{" "}
                  <span className="text-sm font-mono text-emerald-400">
                    {data.overallScore}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-center gap-2 p-2 rounded-md bg-amber-500/5 border border-amber-500/20">
                {" "}
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />{" "}
                <p className="text-xs text-amber-200">
                  {data.itemsFlagged} algorithms flagged for attention
                </p>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {data.algorithms.map((algo: any) => (
                  <div
                    key={algo.algorithm}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {algo.flag ? (
                          <AlertTriangle className="h-4 w-4 text-amber-400" />
                        ) : (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        )}
                        <span className="text-sm font-medium">{algo.algorithm}</span>{" "}
                        <Badge variant="outline" className="text-zinc-400 border-zinc-700">
                          {algo.bitStrength}-bit
                        </Badge>{" "}
                      </div>{" "}
                      <Badge
                        variant="outline"
                        className={`${
                          algo.status === "Approved"
                            ? "text-emerald-400 border-emerald-500/30"
                            : "text-amber-400 border-amber-500/30"
                        }`}
                      >
                        {" "}
                        {algo.status}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{algo.notes}</p>{" "}
                    <p className="text-xs text-zinc-500 pl-6 font-mono">
                      Quantum-safe timeline: {algo.quantumTimeline}
                    </p>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  referenceStandard: data.referenceStandard,
                  itemsFlagged: data.itemsFlagged,
                  overallScore: data.overallScore,
                  assessmentHash: data.assessmentHash,
                }}
                title="algorithm_validation.json"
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
                <RotateCcw className="h-4 w-4 text-emerald-400" /> Key Lifecycle Mapping
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">Lifecycle Compliance Score</span>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Progress value={data.overallScore} className="w-24 h-2" />{" "}
                  <span className="text-sm font-mono text-amber-400">
                    {data.overallScore}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-3 gap-2">
                {" "}
                <div className="p-2 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-emerald-400">{data.compliantStages}</p>{" "}
                  <p className="text-xs text-muted-foreground">Compliant</p>{" "}
                </div>{" "}
                <div className="p-2 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-amber-400">{data.partialStages}</p>{" "}
                  <p className="text-xs text-muted-foreground">Partial</p>{" "}
                </div>{" "}
                <div className="p-2 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-red-400">{data.warningStages}</p>{" "}
                  <p className="text-xs text-muted-foreground">Warning</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {data.lifecycleStages.map((stage: any) => (
                  <div
                    key={stage.stage}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {stage.status === "compliant" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : stage.status === "warning" ? (
                          <XCircle className="h-4 w-4 text-red-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-400" />
                        )}
                        <span className="text-sm font-medium">{stage.stage}</span>{" "}
                      </div>{" "}
                      <Badge
                        variant="outline"
                        className={`${
                          stage.status === "compliant"
                            ? "text-emerald-400 border-emerald-500/30"
                            : stage.status === "warning"
                              ? "text-red-400 border-red-500/30"
                              : "text-amber-400 border-amber-500/30"
                        }`}
                      >
                        {" "}
                        {stage.status}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{stage.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  lifecycleFlow: data.lifecycleFlow,
                  overallScore: data.overallScore,
                  assessmentHash: data.assessmentHash,
                }}
                title="lifecycle_mapping.json"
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
                <HardDrive className="h-4 w-4 text-emerald-400" /> HSM/Storage Evaluation
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">Storage Security Score</span>{" "}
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
                {data.storageEvaluations.map((storage: any) => (
                  <div
                    key={storage.name}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {storage.status === "compliant" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : storage.status === "warning" ? (
                          <AlertTriangle className="h-4 w-4 text-amber-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-400" />
                        )}
                        <div>
                          {" "}
                          <span className="text-sm font-medium">{storage.name}</span>{" "}
                          <span className="text-xs text-muted-foreground ml-2">
                            {storage.model}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                      <Badge
                        variant="outline"
                        className={`${
                          storage.status === "compliant"
                            ? "text-emerald-400 border-emerald-500/30"
                            : storage.status === "warning"
                              ? "text-amber-400 border-amber-500/30"
                              : "text-amber-400 border-amber-500/30"
                        }`}
                      >
                        {" "}
                        {storage.fipsLevel}
                      </Badge>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{storage.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Lock className="h-3.5 w-3.5 text-emerald-400" />{" "}
                    <span className="text-sm font-medium">M-of-N Policy</span>{" "}
                  </div>{" "}
                  <p className="text-xs text-muted-foreground">
                    {data.mOfNPolicy.configured} for {data.mOfNPolicy.scope}
                  </p>{" "}
                  <Badge variant="outline" className="text-emerald-400 border-emerald-500/30">
                    {data.mOfNPolicy.status}
                  </Badge>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1">
                  {" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <Shield className="h-3.5 w-3.5 text-emerald-400" />{" "}
                    <span className="text-sm font-medium">Access Control</span>{" "}
                  </div>{" "}
                  <p className="text-xs text-muted-foreground">{data.accessControl.detail}</p>{" "}
                  <Badge variant="outline" className="text-emerald-400 border-emerald-500/30">
                    {data.accessControl.status}
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
              <CodeBlock
                data={{
                  overallScore: data.overallScore,
                  mOfNPolicy: data.mOfNPolicy,
                  accessControl: data.accessControl.method,
                  assessmentHash: data.assessmentHash,
                }}
                title="hsm_evaluation.json"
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
                <Settings className="h-4 w-4 text-emerald-400" /> Key Rotation Policy Check
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">Rotation Compliance Score</span>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Progress value={data.overallScore} className="w-24 h-2" />{" "}
                  <span className="text-sm font-mono text-amber-400">
                    {data.overallScore}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="grid grid-cols-2 gap-3">
                {" "}
                <div className="p-2 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-amber-400">{data.exceptionsCount}</p>{" "}
                  <p className="text-xs text-muted-foreground">Exceptions Flagged</p>{" "}
                </div>{" "}
                <div className="p-2 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-lg font-bold text-emerald-400">
                    {data.autoRotationCoverage}%
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Auto-Rotation Coverage</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {data.rotationPolicies.map((policy: any) => (
                  <div
                    key={policy.keyType}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {policy.status === "compliant" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-400" />
                        )}
                        <span className="text-sm font-medium">{policy.keyType}</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 shrink-0">
                        {" "}
                        {policy.autoRotation && (
                          <Badge variant="secondary" className="text-xs">
                            Auto
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className={`${
                            policy.status === "compliant"
                              ? "text-emerald-400 border-emerald-500/30"
                              : "text-amber-400 border-amber-500/30"
                          }`}
                        >
                          {" "}
                          {policy.maxCryptoperiod}
                        </Badge>{" "}
                      </div>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{policy.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              {data.overdueKeys.length > 0 && (
                <div className="space-y-2">
                  {" "}
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Overdue Keys (Top 3)
                  </p>{" "}
                  {data.overdueKeys.map((key: any) => (
                    <div
                      key={key.keyId}
                      className="flex items-center justify-between gap-2 p-2 rounded-md bg-red-500/5 border border-red-500/20"
                    >
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />{" "}
                        <code className="text-xs font-mono text-red-300">{key.keyId}</code>{" "}
                        <span className="text-xs text-muted-foreground">{key.owner}</span>{" "}
                      </div>{" "}
                      <Badge variant="outline" className="text-red-400 border-red-500/30">
                        {key.daysOverdue}d overdue
                      </Badge>{" "}
                    </div>
                  ))}
                </div>
              )}
              <CodeBlock
                data={{
                  exceptionsCount: data.exceptionsCount,
                  autoRotationCoverage: `${data.autoRotationCoverage}%`,
                  overallScore: data.overallScore,
                  assessmentHash: data.assessmentHash,
                }}
                title="rotation_policy.json"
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
                <Server className="h-4 w-4 text-emerald-400" /> Disaster Recovery Verification
              </CardTitle>{" "}
              <CardDescription>{data.framework}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900/50 border border-zinc-800">
                {" "}
                <span className="text-sm font-medium">DR Readiness Score</span>{" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Progress value={data.drReadiness} className="w-24 h-2" />{" "}
                  <span className="text-sm font-mono text-emerald-400">
                    {data.drReadiness}%
                  </span>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                {data.drEvaluations.map((evaluation: any) => (
                  <div
                    key={evaluation.area}
                    className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1"
                  >
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        {evaluation.status === "compliant" ? (
                          <CheckCircle className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-400" />
                        )}
                        <span className="text-sm font-medium">{evaluation.area}</span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-2 shrink-0">
                        {" "}
                        <Badge variant="secondary" className="text-xs">
                          {evaluation.frequency}
                        </Badge>{" "}
                        <Badge
                          variant="outline"
                          className={`${
                            evaluation.status === "compliant"
                              ? "text-emerald-400 border-emerald-500/30"
                              : "text-amber-400 border-amber-500/30"
                          }`}
                        >
                          {" "}
                          {evaluation.status}
                        </Badge>{" "}
                      </div>{" "}
                    </div>{" "}
                    <p className="text-xs text-muted-foreground pl-6">{evaluation.detail}</p>{" "}
                  </div>
                ))}
              </div>{" "}
              <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 space-y-1">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Backup Locations
                </p>{" "}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {" "}
                  {data.backupLocations.map((loc: string) => (
                    <Badge key={loc} variant="secondary" className="text-xs">
                      {loc}
                    </Badge>
                  ))}
                </div>{" "}
              </div>{" "}
              <CodeBlock
                data={{
                  drReadiness: `${data.drReadiness}%`,
                  lastFullDRTest: data.lastFullDRTest,
                  backupLocations: data.backupLocations,
                  assessmentHash: data.assessmentHash,
                }}
                title="dr_verification.json"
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
                <FileCheck className="h-4 w-4 text-emerald-400" /> Audit Evidence Package
              </CardTitle>{" "}
              <CardDescription>Package ID: {data.packageId}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-emerald-400">{data.totalPages}</p>{" "}
                  <p className="text-xs text-muted-foreground">Total Pages</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-blue-400">{data.totalEvidenceItems}</p>{" "}
                  <p className="text-xs text-muted-foreground">Evidence Items</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-purple-400">
                    {data.evidenceItems.length}
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Documents</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-1.5">
                {" "}
                {data.evidenceItems.map((item: any) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-zinc-900/50 border border-zinc-800"
                  >
                    {" "}
                    <div className="flex items-center gap-2 min-w-0">
                      {" "}
                      <Archive className="h-3.5 w-3.5 text-emerald-400 shrink-0" />{" "}
                      <div className="min-w-0">
                        {" "}
                        <span className="text-sm truncate block">{item.name}</span>{" "}
                        <span className="text-xs text-muted-foreground">{item.type}</span>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-3 shrink-0">
                      {" "}
                      <span className="text-xs text-muted-foreground">
                        {item.pages ? `${item.pages} pages` : `${item.entries} entries`}
                      </span>{" "}
                      <code className="text-xs font-mono text-zinc-500">
                        {item.checksum.substring(0, 8)}...
                      </code>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
              <CodeBlock
                data={{
                  packageId: data.packageId,
                  packageHash: data.packageHash,
                  merkleRoot: data.merkleRoot,
                  generatedAt: data.generatedAt,
                  auditStandard: data.auditStandard,
                }}
                title="evidence_manifest.json"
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
                <Shield className="h-4 w-4 text-emerald-400" /> NIST 800-57 Compliance Certificate
              </CardTitle>{" "}
              <CardDescription>Certificate ID: {data.certificateId}</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent className="space-y-4">
              {" "}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-emerald-400">{data.scores.overall}%</p>{" "}
                  <p className="text-xs text-muted-foreground">Overall Compliance</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-amber-400">{data.gapsIdentified}</p>{" "}
                  <p className="text-xs text-muted-foreground">Gaps Found</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-purple-400">
                    {data.remediationTimeline}d
                  </p>{" "}
                  <p className="text-xs text-muted-foreground">Remediation</p>{" "}
                </div>{" "}
                <div className="p-3 rounded-md bg-zinc-900/50 border border-zinc-800 text-center">
                  {" "}
                  <p className="text-2xl font-bold text-blue-400">7</p>{" "}
                  <p className="text-xs text-muted-foreground">Domains Assessed</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="space-y-2">
                {" "}
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Domain Scores
                </p>{" "}
                <div className="space-y-1.5">
                  {" "}
                  {[
                    { label: "Key Inventory Coverage", score: data.scores.keyInventory },
                    { label: "Algorithm Strength", score: data.scores.algorithmStrength },
                    { label: "Lifecycle Management", score: data.scores.lifecycleManagement },
                    { label: "Storage Security", score: data.scores.storageSecurity },
                    { label: "Rotation Compliance", score: data.scores.rotationCompliance },
                    { label: "DR Readiness", score: data.scores.drReadiness },
                  ].map((domain) => (
                    <div
                      key={domain.label}
                      className="flex items-center justify-between gap-2 p-2 rounded-md bg-zinc-900/50 border border-zinc-800"
                    >
                      {" "}
                      <span className="text-sm">{domain.label}</span>{" "}
                      <div className="flex items-center gap-2">
                        {" "}
                        <Progress value={domain.score} className="w-20 h-1.5" />{" "}
                        <span
                          className={`text-sm font-mono w-10 text-right ${
                            domain.score >= 90
                              ? "text-emerald-400"
                              : domain.score >= 85
                                ? "text-blue-400"
                                : "text-amber-400"
                          }`}
                        >
                          {domain.score}%
                        </span>{" "}
                      </div>{" "}
                    </div>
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
                          gap.severity === "Medium"
                            ? "text-amber-400 border-amber-500/30"
                            : "text-blue-400 border-blue-500/30"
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
                  overallCompliance: `${data.scores.overall}%`,
                  evidenceHash: data.evidenceHash,
                  merkleRoot: data.merkleRoot,
                  issuedAt: data.issuedAt,
                  validUntil: data.validUntil,
                  signatureAlgorithm: data.signatureAlgorithm,
                  digitalSignature: data.digitalSignature.substring(0, 64) + "...",
                }}
                title="compliance_certificate.json"
              />{" "}
              <div className="flex flex-wrap gap-3 pt-2">
                {" "}
                <Button onClick={handleDownloadAuditPack} data-testid="button-download-audit-pack">
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Download Audit Pack
                </Button>{" "}
                <Button
                  variant="outline"
                  onClick={handleExportCertificate}
                  data-testid="button-export-certificate"
                >
                  {" "}
                  <Shield className="h-4 w-4 mr-2" /> Export Certificate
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
        message="This demo uses simulated data for illustration. No real cryptographic key data is created or stored."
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
                <Key className="h-8 w-8 text-primary" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold" data-testid="text-page-title">
                  NIST 800-57 Key Management Audit
                </h1>{" "}
                <p className="text-sm text-muted-foreground">
                  cryptographic key lifecycle audit aligned with
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between text-sm">
              {" "}
              <span className="text-muted-foreground">Audit Progress</span>{" "}
              <div className="flex items-center gap-2">
                {" "}
                {demoState.complianceScore !== null && (
                  <Badge variant="outline" className="text-emerald-400">
                    {" "}
                    Score: {demoState.complianceScore}%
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
                <CardTitle className="text-sm">Audit Steps</CardTitle>{" "}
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
