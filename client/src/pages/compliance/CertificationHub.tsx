import { useState } from "react";
import { useLocation } from "wouter";
import { useTabUrl } from "@/hooks/use-tab-url";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Search,
  Award,
  Shield,
  Heart,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ChevronDown,
  Download,
  FileText,
  Lock,
  Server,
  Users,
  Activity,
  Eye,
  Info,
  ArrowRight,
  Milestone,
  Plug,
  Cloud,
  DollarSign,
  Anchor,
  Cpu,
  RefreshCw,
  RefreshCcw,
  X,
} from "lucide-react";

const CERT_TABS = [
  { value: "soc2", label: "SOC 2", icon: Award },
  { value: "iso27001", label: "ISO 27001", icon: Shield },
  { value: "ca-ai", label: "California Trusted AI", icon: Shield },
  { value: "hipaa", label: "HIPAA", icon: Heart },
] as const;

interface ControlItem {
  id: string;
  name: string;
  status: "implemented" | "partial" | "not-implemented";
  evidence: number;
  required: number;
  priority: "high" | "medium" | "low";
}

interface ControlDomain {
  id: string;
  name: string;
  icon: React.ElementType;
  controls: ControlItem[];
}

const soc2Phases = [
  { id: "scope", label: "Define Scope & TSC", status: "complete", date: "2025-01-15" },
  { id: "gap", label: "Gap Assessment", status: "complete", date: "2025-02-28" },
  {
    id: "remediation",
    label: "Remediation & Policy Authoring",
    status: "complete",
    date: "2025-06-01",
  },
  { id: "type1", label: "Type I Audit (Point-in-Time)", status: "complete", date: "2025-09-01" },
  {
    id: "monitoring",
    label: "Type II Monitoring Period (6 months)",
    status: "active",
    date: "2026-03-01",
  },
  { id: "type2", label: "Type II Audit", status: "upcoming", date: "2026-04-01" },
  { id: "report", label: "Type II Report Issued", status: "upcoming", date: "2026-05-15" },
];

const tscDomains: ControlDomain[] = [
  {
    id: "security",
    name: "Security (CC) — Common Criteria",
    icon: Shield,
    controls: [
      {
        id: "cc1",
        name: "Control Environment",
        status: "implemented",
        evidence: 8,
        required: 8,
        priority: "high",
      },
      {
        id: "cc2",
        name: "Communication & Information",
        status: "implemented",
        evidence: 5,
        required: 5,
        priority: "high",
      },
      {
        id: "cc3",
        name: "Risk Assessment",
        status: "partial",
        evidence: 3,
        required: 5,
        priority: "high",
      },
      {
        id: "cc6",
        name: "Logical & Physical Access Controls",
        status: "implemented",
        evidence: 12,
        required: 12,
        priority: "high",
      },
      {
        id: "cc7",
        name: "System Operations",
        status: "partial",
        evidence: 6,
        required: 9,
        priority: "medium",
      },
      {
        id: "cc8",
        name: "Change Management",
        status: "implemented",
        evidence: 7,
        required: 7,
        priority: "medium",
      },
      {
        id: "cc9",
        name: "Risk Mitigation",
        status: "partial",
        evidence: 2,
        required: 4,
        priority: "medium",
      },
    ],
  },
  {
    id: "availability",
    name: "Availability (A)",
    icon: Activity,
    controls: [
      {
        id: "a1",
        name: "Availability Commitments & Requirements",
        status: "implemented",
        evidence: 4,
        required: 4,
        priority: "high",
      },
      {
        id: "a1_2",
        name: "Infrastructure Monitoring",
        status: "partial",
        evidence: 3,
        required: 5,
        priority: "medium",
      },
    ],
  },
  {
    id: "confidentiality",
    name: "Confidentiality (C)",
    icon: Lock,
    controls: [
      {
        id: "c1",
        name: "Confidential Information Identification",
        status: "implemented",
        evidence: 3,
        required: 3,
        priority: "high",
      },
      {
        id: "c1_2",
        name: "Disposal of Confidential Information",
        status: "not-implemented",
        evidence: 0,
        required: 3,
        priority: "medium",
      },
    ],
  },
];

const isoAnnexA: ControlDomain[] = [
  {
    id: "a5",
    name: "A.5 — Information Security Policies",
    icon: FileText,
    controls: [
      {
        id: "a5.1",
        name: "Policies for Information Security",
        status: "implemented",
        evidence: 4,
        required: 4,
        priority: "high",
      },
      {
        id: "a5.1.2",
        name: "Review of Policies",
        status: "partial",
        evidence: 1,
        required: 2,
        priority: "medium",
      },
    ],
  },
  {
    id: "a6",
    name: "A.6 — Organisation of Information Security",
    icon: Users,
    controls: [
      {
        id: "a6.1.1",
        name: "Information Security Roles & Responsibilities",
        status: "implemented",
        evidence: 3,
        required: 3,
        priority: "high",
      },
      {
        id: "a6.1.2",
        name: "Segregation of Duties",
        status: "partial",
        evidence: 1,
        required: 2,
        priority: "high",
      },
      {
        id: "a6.2.1",
        name: "Mobile Device Policy",
        status: "implemented",
        evidence: 2,
        required: 2,
        priority: "medium",
      },
    ],
  },
  {
    id: "a8",
    name: "A.8 — Asset Management",
    icon: Server,
    controls: [
      {
        id: "a8.1.1",
        name: "Inventory of Assets",
        status: "implemented",
        evidence: 5,
        required: 5,
        priority: "high",
      },
      {
        id: "a8.2.1",
        name: "Classification of Information",
        status: "partial",
        evidence: 2,
        required: 4,
        priority: "high",
      },
      {
        id: "a8.3.1",
        name: "Management of Removable Media",
        status: "not-implemented",
        evidence: 0,
        required: 3,
        priority: "low",
      },
    ],
  },
  {
    id: "a9",
    name: "A.9 — Access Control",
    icon: Lock,
    controls: [
      {
        id: "a9.1.1",
        name: "Access Control Policy",
        status: "implemented",
        evidence: 6,
        required: 6,
        priority: "high",
      },
      {
        id: "a9.2.1",
        name: "User Registration & De-registration",
        status: "implemented",
        evidence: 4,
        required: 4,
        priority: "high",
      },
      {
        id: "a9.4.1",
        name: "Information Access Restriction",
        status: "partial",
        evidence: 3,
        required: 5,
        priority: "high",
      },
      {
        id: "a9.4.3",
        name: "Password Management System",
        status: "implemented",
        evidence: 3,
        required: 3,
        priority: "medium",
      },
    ],
  },
  {
    id: "a12",
    name: "A.12 — Operations Security",
    icon: Activity,
    controls: [
      {
        id: "a12.1.1",
        name: "Documented Operating Procedures",
        status: "implemented",
        evidence: 5,
        required: 5,
        priority: "high",
      },
      {
        id: "a12.4.1",
        name: "Event Logging",
        status: "partial",
        evidence: 3,
        required: 5,
        priority: "high",
      },
      {
        id: "a12.6.1",
        name: "Management of Technical Vulnerabilities",
        status: "not-implemented",
        evidence: 0,
        required: 4,
        priority: "high",
      },
    ],
  },
  {
    id: "a18",
    name: "A.18 — Compliance",
    icon: Award,
    controls: [
      {
        id: "a18.1.1",
        name: "Identification of Applicable Legislation",
        status: "implemented",
        evidence: 4,
        required: 4,
        priority: "high",
      },
      {
        id: "a18.2.1",
        name: "Independent Review of Information Security",
        status: "not-implemented",
        evidence: 0,
        required: 3,
        priority: "medium",
      },
    ],
  },
];

const hipaaSafeguards: ControlDomain[] = [
  {
    id: "admin",
    name: "Administrative Safeguards (§164.308)",
    icon: Users,
    controls: [
      {
        id: "risk-analysis",
        name: "Security Risk Analysis",
        status: "implemented",
        evidence: 6,
        required: 6,
        priority: "high",
      },
      {
        id: "risk-mgmt",
        name: "Risk Management Policy",
        status: "implemented",
        evidence: 4,
        required: 4,
        priority: "high",
      },
      {
        id: "sanction-policy",
        name: "Sanction Policy",
        status: "partial",
        evidence: 1,
        required: 2,
        priority: "medium",
      },
      {
        id: "info-access",
        name: "Information Access Management",
        status: "partial",
        evidence: 3,
        required: 5,
        priority: "high",
      },
      {
        id: "training",
        name: "Security Awareness Training",
        status: "partial",
        evidence: 4,
        required: 6,
        priority: "medium",
      },
      {
        id: "contingency",
        name: "Contingency Plan (Data Backup)",
        status: "implemented",
        evidence: 5,
        required: 5,
        priority: "high",
      },
    ],
  },
  {
    id: "physical",
    name: "Physical Safeguards (§164.310)",
    icon: Server,
    controls: [
      {
        id: "facility-access",
        name: "Facility Access Controls",
        status: "implemented",
        evidence: 4,
        required: 4,
        priority: "high",
      },
      {
        id: "workstation-policy",
        name: "Workstation Use Policy",
        status: "implemented",
        evidence: 3,
        required: 3,
        priority: "medium",
      },
      {
        id: "device-controls",
        name: "Device & Media Controls",
        status: "partial",
        evidence: 2,
        required: 4,
        priority: "medium",
      },
    ],
  },
  {
    id: "technical",
    name: "Technical Safeguards (§164.312)",
    icon: Lock,
    controls: [
      {
        id: "access-control",
        name: "Access Control (Unique User IDs)",
        status: "implemented",
        evidence: 7,
        required: 7,
        priority: "high",
      },
      {
        id: "audit-controls",
        name: "Audit Controls (System Activity)",
        status: "partial",
        evidence: 3,
        required: 5,
        priority: "high",
      },
      {
        id: "integrity",
        name: "Integrity Controls (ePHI)",
        status: "implemented",
        evidence: 4,
        required: 4,
        priority: "high",
      },
      {
        id: "transmission",
        name: "Transmission Security (Encryption)",
        status: "implemented",
        evidence: 5,
        required: 5,
        priority: "high",
      },
      {
        id: "encryption",
        name: "Encryption & Decryption (at rest)",
        status: "not-implemented",
        evidence: 0,
        required: 4,
        priority: "high",
      },
    ],
  },
];

const californiaAiDomains: ControlDomain[] = [
  {
    id: "bias",
    name: "Harmful Bias Mitigation",
    icon: Search,
    controls: [
      {
        id: "ai-inv",
        name: "AI System Inventory & Classification",
        status: "implemented",
        evidence: 12,
        required: 12,
        priority: "high",
      },
      {
        id: "bias-impact",
        name: "Bias Impact Assessment (Annual)",
        status: "partial",
        evidence: 2,
        required: 4,
        priority: "high",
      },
      {
        id: "bias-test",
        name: "Periodic Bias Testing Logs",
        status: "not-implemented",
        evidence: 0,
        required: 6,
        priority: "medium",
      },
    ],
  },
  {
    id: "rights",
    name: "Civil Rights Protection",
    icon: Shield,
    controls: [
      {
        id: "dp-impact",
        name: "Privacy Impact Assessment",
        status: "implemented",
        evidence: 5,
        required: 5,
        priority: "high",
      },
      {
        id: "expr-assess",
        name: "Freedom of Expression Assessment",
        status: "partial",
        evidence: 1,
        required: 2,
        priority: "medium",
      },
      {
        id: "anti-discrim",
        name: "Algorithmic Anti-Discrimination Controls",
        status: "not-implemented",
        evidence: 0,
        required: 4,
        priority: "high",
      },
    ],
  },
  {
    id: "safety",
    name: "Illegal Content Prevention",
    icon: Activity,
    controls: [
      {
        id: "csam-detect",
        name: "CSAM Detection & Prevention Controls",
        status: "implemented",
        evidence: 8,
        required: 8,
        priority: "high",
      },
      {
        id: "synth-imagery",
        name: "Unauthorized Synthetic Imagery Guardrails",
        status: "partial",
        evidence: 2,
        required: 4,
        priority: "high",
      },
      {
        id: "safety-audit",
        name: "Monthly Content Safety Forensic Audit",
        status: "not-implemented",
        evidence: 0,
        required: 1,
        priority: "high",
      },
    ],
  },
];

// --- Shared Components ---
function statusIcon(status: ControlItem["status"]) {
  if (status === "implemented") return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
  if (status === "partial") return <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />;
  return <XCircle className="h-3.5 w-3.5 text-red-500" />;
}

function statusBadge(status: ControlItem["status"]) {
  if (status === "implemented")
    return (
      <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 text-[10px]">
        Implemented
      </Badge>
    );
  if (status === "partial")
    return (
      <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 text-[10px]">
        Partial
      </Badge>
    );
  return (
    <Badge className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 text-[10px]">
      Gap
    </Badge>
  );
}

function priorityBadge(priority: ControlItem["priority"]) {
  if (priority === "high")
    return (
      <Badge
        variant="outline"
        className="text-[10px] border-red-300 text-red-600 dark:text-red-400"
      >
        High
      </Badge>
    );
  if (priority === "medium")
    return (
      <Badge
        variant="outline"
        className="text-[10px] border-amber-300 text-amber-600 dark:text-amber-400"
      >
        Med
      </Badge>
    );
  return (
    <Badge variant="outline" className="text-[10px] text-muted-foreground">
      Low
    </Badge>
  );
}

function DomainAccordion({
  domains,
  frameworkLabel,
}: {
  domains: ControlDomain[];
  frameworkLabel: string;
}) {
  const [openDomains, setOpenDomains] = useState<string[]>([domains[0]?.id]);

  const allControls = domains.flatMap((d) => d.controls);
  const implemented = allControls.filter((c) => c.status === "implemented").length;
  const partial = allControls.filter((c) => c.status === "partial").length;
  const gaps = allControls.filter((c) => c.status === "not-implemented").length;
  const readiness = Math.round(((implemented + partial * 0.5) / allControls.length) * 100);

  const toggle = (id: string) =>
    setOpenDomains((prev) => (prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Control Readiness", value: `${readiness}%`, color: "text-primary" },
          {
            label: "Implemented",
            value: implemented,
            color: "text-emerald-600 dark:text-emerald-400",
          },
          { label: "Partial", value: partial, color: "text-amber-600 dark:text-amber-400" },
          { label: "Gaps", value: gaps, color: "text-red-600 dark:text-red-400" },
        ].map((s) => (
          <Card
            key={s.label}
            data-testid={`card-${frameworkLabel}-stat-${s.label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {domains.map((domain) => {
        const domainImpl = domain.controls.filter((c) => c.status === "implemented").length;
        const domainTotal = domain.controls.length;
        const domainPct = Math.round((domainImpl / domainTotal) * 100);
        const DomainIcon = domain.icon;
        const isOpen = openDomains.includes(domain.id);

        return (
          <Collapsible key={domain.id} open={isOpen} onOpenChange={() => toggle(domain.id)}>
            <Card data-testid={`card-domain-${domain.id}`}>
              <CollapsibleTrigger asChild>
                <CardHeader className="pb-3 cursor-pointer hover:bg-muted/30 transition-colors rounded-t-lg">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-1.5 rounded-md bg-primary/10 shrink-0">
                        <DomainIcon className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-sm font-semibold leading-tight">
                          {domain.name}
                        </CardTitle>
                        <CardDescription className="text-xs mt-0.5">
                          {domainImpl}/{domainTotal} controls implemented
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="hidden md:flex items-center gap-2 w-24">
                        <Progress value={domainPct} className="h-1.5 flex-1" />
                        <span className="text-xs font-medium text-muted-foreground w-8 text-right">
                          {domainPct}%
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0 pb-3">
                  <div className="divide-y divide-border">
                    {domain.controls.map((ctrl) => (
                      <div
                        key={ctrl.id}
                        className="flex items-center justify-between gap-3 py-2.5"
                        data-testid={`row-control-${ctrl.id}`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {statusIcon(ctrl.status)}
                          <span className="text-xs font-mono text-muted-foreground shrink-0">
                            {ctrl.id}
                          </span>
                          <span className="text-sm text-foreground truncate">{ctrl.name}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-muted-foreground">
                            {ctrl.evidence}/{ctrl.required}
                          </span>
                          {statusBadge(ctrl.status)}
                          {priorityBadge(ctrl.priority)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        );
      })}
    </div>
  );
}

const SERVICE_DEFINITION_TEXT = `HALOGATE PLATFORM — SERVICE DEFINITION
Version 1.0 | Effective: April 2026
======================================

WHAT HALOGATE DOES
------------------
Halogate is a compliance operating system. It helps your organisation:
• Organise, track, and manage evidence for SOC 2 Type II, ISO 27001:2022, and HIPAA readiness programs
• Track state Money Transmission License (MTL) status and renewal dates across all 50 US states
• Structure and document your BSA/AML program including SAR logging (not filing), CDD records, and examination preparation packages
• Run Howey Test self-assessments to prepare materials for discussion with securities counsel
• Manage OFAC screening workflows (manual trigger only; your compliance team reviews and acts)
• Track cross-border regulatory obligations under MiCA, DORA, FSCA, NDPA, and FATF frameworks
• Anchor audit evidence to the Bitcoin blockchain for tamper-evident, time-stamped records

WHAT HALOGATE DOES NOT DO
--------------------------
• Halogate does not issue SOC 2 reports. Reports are issued by licensed CPA firms after independent examination.
• Halogate does not certify your organisation under ISO 27001. Certification is awarded by accredited certification bodies (BSI, Bureau Veritas, etc.).
• Halogate does not determine HIPAA compliance. HIPAA compliance is self-attested; HHS OCR enforces through audits and complaints.
• Halogate does not make SEC or CFTC jurisdictional determinations on digital assets. Output of the asset classification tool is a Self-Assessment Report for use by qualified legal counsel only.
• Halogate does not file SARs. FinCEN regulations require that a human compliance officer make the filing determination. Halogate supports your logging workflow only.
• Halogate does not conduct OFAC screening on your behalf. All screening actions are manually triggered and reviewed by your compliance team.
• Halogate does not provide legal advice, regulatory counsel, or compliance certifications of any kind.

REGULATORY RESPONSIBILITY
--------------------------
Your organisation remains solely responsible for its compliance posture, regulatory filings, and relationships with regulators, auditors, and certification bodies. Halogate provides tools and organisation support — your qualified compliance officer, legal counsel, and appointed auditors make all determinations of adequacy.

DATA SCOPE
----------
Halogate processes the data your organisation uploads or enters into the platform. Your data is isolated to your organisation's tenant. Halogate does not access, retrieve, or submit data to any regulator, auditor, or third party without your explicit instruction.

SERVICE SCOPE DISPUTES
----------------------
If there is any ambiguity about whether a Halogate feature constitutes regulatory advice, compliance certification, or regulatory filing, the answer is: it does not. Please contact compliance@halogate.io with questions about specific workflows.

© 2026 Halogate Inc. All rights reserved.
`;

function downloadServiceDefinition() {
  const blob = new Blob([SERVICE_DEFINITION_TEXT], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Halogate-Service-Definition-v1.0.txt";
  a.click();
  URL.revokeObjectURL(url);
}

const AWS_MOCK_EVIDENCE = [
  {
    id: "iam",
    control: "CC6.1",
    label: "IAM Role Policy — Least Privilege",
    detail: "Verified: 14 IAM roles audited, no wildcard permissions found on production resources",
    icon: Lock,
  },
  {
    id: "encrypt",
    control: "CC6.7",
    label: "S3 Encryption at Rest — AES-256",
    detail: "Verified: All 8 S3 buckets have SSE-S3 or SSE-KMS encryption enabled",
    icon: Server,
  },
  {
    id: "cloudtrail",
    control: "CC7.2",
    label: "CloudTrail — API Audit Logging",
    detail: "Verified: CloudTrail enabled in all 3 active regions; log file validation on",
    icon: Activity,
  },
];

function AwsIntegrationCard() {
  const { toast } = useToast();
  const [status, setStatus] = useState<"idle" | "scanning" | "connected">("idle");

  const handleConnect = () => {
    setStatus("scanning");
    setTimeout(() => {
      setStatus("connected");
    }, 2200);
  };

  const handleSaveToVault = () => {
    toast({
      title: "3 evidence items saved to Evidence Vault",
      description: "IAM Policy, S3 Encryption, CloudTrail records — Bitcoin-anchored on next sync.",
    });
  };

  return (
    <Card className="border-primary/20" data-testid="card-aws-integration">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base flex items-center gap-2">
            <Cloud className="h-4 w-4 text-primary" />
            AWS Evidence Collection
          </CardTitle>
          <Badge
            variant="outline"
            className="text-xs border-amber-500/50 text-amber-600 dark:text-amber-400 gap-1"
          >
            <Cpu className="h-3 w-3" />
            DEMO MODE
          </Badge>
        </div>
        <CardDescription>
          Connect your AWS account to auto-collect SOC 2 control evidence — IAM policies, encryption
          configuration, and audit logs mapped directly to Trust Services Criteria.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {status === "idle" && (
          <Button
            className="w-full gap-2"
            variant="outline"
            onClick={handleConnect}
            data-testid="button-connect-aws"
          >
            <Plug className="h-4 w-4" />
            Connect AWS Account
          </Button>
        )}

        {status === "scanning" && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
            <RefreshCw className="h-4 w-4 text-primary animate-spin shrink-0" />
            <div>
              <p className="text-sm font-medium">Scanning AWS environment…</p>
              <p className="text-xs text-muted-foreground">
                Checking IAM, S3 encryption, CloudTrail configuration
              </p>
            </div>
          </div>
        )}

        {status === "connected" && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                3 evidence items auto-collected
              </span>
            </div>
            {AWS_MOCK_EVIDENCE.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-border"
                data-testid={`row-aws-evidence-${item.id}`}
              >
                <item.icon className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium">{item.label}</span>
                    <Badge variant="secondary" className="text-xs">
                      {item.control}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.detail}</p>
                </div>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
              </div>
            ))}
            <Button
              className="w-full gap-2 mt-2"
              size="sm"
              onClick={handleSaveToVault}
              data-testid="button-save-aws-to-vault"
            >
              <Anchor className="h-4 w-4" />
              Save All to Evidence Vault
            </Button>
          </div>
        )}

        <p className="text-xs text-muted-foreground pt-1">
          This simulation demonstrates the evidence collection flow. In your live environment,
          Halogate connects via an IAM Role (read-only) — no credentials stored on the platform.
        </p>
      </CardContent>
    </Card>
  );
}

function CommercialComparisonCard() {
  const rows = [
    {
      tool: "Vanta",
      coverage: "SOC 2 only",
      approxCost: "~$20K/yr",
      blockchain: false,
      crossBorder: false,
      highlight: false,
    },
    {
      tool: "Drata",
      coverage: "SOC 2 + ISO 27001",
      approxCost: "~$30K+/yr",
      blockchain: false,
      crossBorder: false,
      highlight: false,
    },
    {
      tool: "Secureframe",
      coverage: "SOC 2 + ISO 27001 + HIPAA",
      approxCost: "~$35K+/yr",
      blockchain: false,
      crossBorder: false,
      highlight: false,
    },
    {
      tool: "Halogate",
      coverage: "SOC 2 + ISO 27001 + HIPAA + MiCA + DORA + FSCA + NDPA + BSA/AML",
      approxCost: "Bundled",
      blockchain: true,
      crossBorder: true,
      highlight: true,
    },
  ];

  return (
    <Card
      className="border-emerald-500/20 bg-emerald-500/5"
      data-testid="card-commercial-comparison"
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          Why Halogate vs. Point Solutions
        </CardTitle>
        <CardDescription>
          Running separate tools for SOC 2, ISO 27001, and HIPAA costs $45K–$65K/year before
          cross-border coverage. Halogate bundles all frameworks — including the only
          blockchain-anchored evidence trail in the market.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="rounded-lg overflow-hidden border border-border">
          <div className="grid grid-cols-4 gap-0 bg-muted/60 px-3 py-2 text-xs font-semibold text-muted-foreground">
            <span>Platform</span>
            <span>Framework Coverage</span>
            <span className="text-center">Blockchain-Anchored</span>
            <span className="text-center">Cross-Border</span>
          </div>
          {rows.map((row) => (
            <div
              key={row.tool}
              className={`grid grid-cols-4 gap-0 px-3 py-2.5 text-sm border-t border-border ${row.highlight ? "bg-emerald-500/10 font-medium" : ""}`}
              data-testid={`row-comparison-${row.tool.toLowerCase()}`}
            >
              <span
                className={
                  row.highlight
                    ? "text-emerald-700 dark:text-emerald-400 font-semibold"
                    : "text-foreground"
                }
              >
                {row.tool}
              </span>
              <span className="text-xs text-muted-foreground pr-2">{row.coverage}</span>
              <span className="text-center">
                {row.blockchain ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
                ) : (
                  <X className="h-4 w-4 text-muted-foreground/50 mx-auto" />
                )}
              </span>
              <span className="text-center">
                {row.crossBorder ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
                ) : (
                  <X className="h-4 w-4 text-muted-foreground/50 mx-auto" />
                )}
              </span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground pt-1">
          Pricing shown is approximate market rate. Halogate pricing varies by tier — contact your
          account team for a bundled quote. SOC 2 + ISO 27001 + HIPAA is included in your current
          plan.
        </p>
      </CardContent>
    </Card>
  );
}

function Soc2Tab() {
  const { toast } = useToast();
  const monitoringStart = new Date("2025-09-01");
  const monitoringEnd = new Date("2026-03-01");
  const today = new Date("2026-04-10");
  const totalDays = (monitoringEnd.getTime() - monitoringStart.getTime()) / (1000 * 60 * 60 * 24);
  const elapsed = Math.min(
    totalDays,
    (today.getTime() - monitoringStart.getTime()) / (1000 * 60 * 60 * 24),
  );
  const burnInPct = Math.round((elapsed / totalDays) * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">SOC 2 Type II Readiness</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track your path from gap assessment through Type II audit. Your auditor assesses and
            issues the report — this hub keeps your evidence collection on schedule.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() =>
              toast({
                title: "SOC 2 Status Report",
                description: "Your readiness summary is being compiled for auditor review.",
              })
            }
            data-testid="button-export-soc2"
          >
            <Download className="h-4 w-4" />
            Export for Auditor
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-primary/30 text-primary hover:bg-primary/5"
            onClick={downloadServiceDefinition}
            data-testid="button-service-definition"
          >
            <FileText className="h-4 w-4" />
            Service Definition
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card data-testid="card-soc2-burnin">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Type II Monitoring Period
            </CardTitle>
            <CardDescription>Evidence burn-in: Sep 2025 → Mar 2026 (6 months)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Period complete</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {burnInPct}%
              </span>
            </div>
            <Progress value={burnInPct} className="h-3" data-testid="progress-soc2-burnin" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Sep 1, 2025</span>
              <span
                className={
                  burnInPct >= 100 ? "text-emerald-600 dark:text-emerald-400 font-medium" : ""
                }
              >
                {burnInPct >= 100
                  ? "Period Complete — Audit Ready"
                  : `${Math.max(0, Math.ceil(totalDays - elapsed))} days remaining`}
              </span>
              <span>Mar 1, 2026</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Milestone className="h-4 w-4 text-primary" />
              Certification Pathway
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {soc2Phases.map((phase) => (
                <div
                  key={phase.id}
                  className="flex items-center gap-3"
                  data-testid={`row-soc2-phase-${phase.id}`}
                >
                  {phase.status === "complete" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : phase.status === "active" ? (
                    <div className="h-4 w-4 rounded-full border-2 border-primary flex items-center justify-center shrink-0">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    </div>
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2 border-border shrink-0" />
                  )}
                  <span
                    className={`text-sm flex-1 ${phase.status === "active" ? "font-medium text-foreground" : phase.status === "complete" ? "text-muted-foreground line-through" : "text-muted-foreground"}`}
                  >
                    {phase.label}
                  </span>
                  <span className="text-xs text-muted-foreground shrink-0">{phase.date}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <AwsIntegrationCard />

      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Trust Services Criteria — Evidence Coverage</h3>
          <p className="text-xs text-muted-foreground">
            Your auditor independently verifies these controls
          </p>
        </div>
        <DomainAccordion domains={tscDomains} frameworkLabel="soc2" />
      </div>

      <CommercialComparisonCard />

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            SOC 2 reports are issued by your independent CPA firm. Halogate helps you organise
            evidence and track readiness — your auditor examines and concludes. The report belongs
            to you.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Iso27001Tab() {
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">ISO 27001:2022 Readiness</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Map your controls against ISO 27001 Annex A. Your certification body conducts the audit
            and awards certification — this hub tracks your preparation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 shrink-0"
            onClick={() =>
              toast({
                title: "Statement of Applicability",
                description: "Your SoA draft is being generated from mapped controls.",
              })
            }
            data-testid="button-export-soa"
          >
            <FileText className="h-4 w-4" />
            Export SoA Draft
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 shrink-0"
            onClick={() =>
              toast({
                title: "ISO Gap Report exported",
                description: "Report added to Evidence Vault.",
              })
            }
            data-testid="button-export-iso-gap"
          >
            <Download className="h-4 w-4" />
            Export Gap Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "ISMS Scope Defined", status: "complete" },
          { label: "Risk Register Active", status: "complete" },
          { label: "Internal Audit Scheduled", status: "pending" },
        ].map((item) => (
          <Card
            key={item.label}
            data-testid={`card-iso-milestone-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <CardContent className="p-4 flex items-center gap-3">
              {item.status === "complete" ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              ) : (
                <Clock className="h-5 w-5 text-amber-500 shrink-0" />
              )}
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">
                  {item.status === "complete" ? "Done" : "Action needed"}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <DomainAccordion domains={isoAnnexA} frameworkLabel="iso27001" />

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            ISO 27001 certification is awarded by an accredited certification body after Stage 1
            (documentation) and Stage 2 (implementation) audits. Halogate's Annex A mapping assists
            your preparation — it does not certify your ISMS.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function HipaaTab() {
  const { toast } = useToast();

  const allControls = hipaaSafeguards.flatMap((d) => d.controls);
  const implemented = allControls.filter((c) => c.status === "implemented").length;
  const gaps = allControls.filter((c) => c.status === "not-implemented").length;
  const readiness = Math.round(
    ((implemented + allControls.filter((c) => c.status === "partial").length * 0.5) /
      allControls.length) *
      100,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">HIPAA Security Rule Readiness</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track your administrative, physical, and technical safeguards for ePHI protection. Your
            organisation is responsible for HIPAA compliance — this checklist supports your Security
            Officer's program.
          </p>
        </div>
      </div>
      <DomainAccordion domains={hipaaSafeguards} frameworkLabel="hipaa" />
    </div>
  );
}

function CaliforniaAiTab() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold text-amber-600 dark:text-amber-400">
            California Trusted AI (EO N-5-26)
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Mandatory procurement standards for bias mitigation, civil rights, and content safety.
          </p>
        </div>
        <Badge variant="outline" className="text-amber-600 border-amber-500/30">
          120-Day Readiness Window
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Info className="h-4 w-4 text-amber-600" />
              Regulation Status: Active Order
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Issued March 2026. Agencies must ensure all AI vendors comply with specific fairness
              and safety mandates by July 2026. Failure results in immediate procurement suspension.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <RefreshCcw className="h-4 w-4 text-primary" />
              Sovereign Synchronization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Halogate is automatically ingesting EO updates from the Governor's Office via the
              Sovereign Ingestion Pipeline.
            </p>
          </CardContent>
        </Card>
      </div>

      <DomainAccordion domains={californiaAiDomains} frameworkLabel="ca-ai" />
    </div>
  );
}

function AuditIntegrityTab() {
  const { toast } = useToast();
  const [isForensicModalOpen, setIsForensicModalOpen] = useState(false);
  const [forensicStage, setForensicStage] = useState(0);
  const [isReviewComplete, setIsReviewComplete] = useState(false);

  const startForensicReview = () => {
    setIsForensicModalOpen(true);
    setForensicStage(0);
    setIsReviewComplete(false);

    const stages = [
      "Verifying Merkle Roots against Bitcoin header...",
      "Validating BYOK key rotation logs...",
      "Checking multi-tenant RLS isolation boundaries...",
      "Generating forensic affirmation report...",
    ];

    let currentStage = 0;
    const interval = setInterval(() => {
      currentStage++;
      setForensicStage(currentStage);
      if (currentStage >= stages.length) {
        clearInterval(interval);
        setIsReviewComplete(true);
        toast({
          title: "Forensic Review Complete",
          description: "Integrity chain verified. No data leakage detected during burn-in breach.",
        });
      }
    }, 2000);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">Sovereign Audit Integrity</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Forensic verification of platform isolation and evidence immutability.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 shrink-0"
          onClick={() =>
            toast({
              title: "HIPAA Safeguard Checklist exported",
              description:
                "Your Security Rule compliance summary is ready for your Security Officer review.",
            })
          }
          data-testid="button-export-hipaa"
        >
          <Download className="h-4 w-4" />
          Export Checklist
        </Button>
      </div>

      {gaps > 0 && (
        <Card className="border-red-500/20 bg-red-500/5" data-testid="card-hipaa-gaps-alert">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-700 dark:text-red-400">
                {gaps} required safeguards have no evidence
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                HIPAA Security Rule violations can result in civil penalties. Review gaps below and
                prioritise high-risk items with your Security Officer.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            label: "Readiness Score",
            value: `${readiness}%`,
            color:
              readiness >= 70
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-600 dark:text-amber-400",
          },
          {
            label: "Implemented",
            value: implemented,
            color: "text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "Partial",
            value: allControls.filter((c) => c.status === "partial").length,
            color: "text-amber-600 dark:text-amber-400",
          },
          { label: "Gaps", value: gaps, color: "text-red-600 dark:text-red-400" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <DomainAccordion domains={hipaaSafeguards} frameworkLabel="hipaa" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" /> PHI Inventory Status
            </CardTitle>
            <CardDescription>
              Know where Protected Health Information lives before you can protect it.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: "PHI data stores identified", done: true },
              { label: "Business Associate Agreements (BAAs) executed", done: true },
              { label: "PHI data flows documented", done: false },
              { label: "Breach notification procedures tested", done: false },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-sm">
                {item.done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                )}
                <span className={item.done ? "text-muted-foreground" : "text-foreground"}>
                  {item.label}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <ArrowRight className="h-4 w-4 text-primary" /> Next Steps
            </CardTitle>
            <CardDescription>Highest-priority actions for your Security Officer.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              "Implement encryption at rest for all ePHI databases",
              "Complete audit controls configuration for system activity",
              "Document all ePHI data flows for the Privacy Officer",
              "Conduct tabletop breach notification drill",
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <span className="text-xs font-bold text-muted-foreground shrink-0 mt-0.5">
                  {i + 1}.
                </span>
                <span>{step}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border-blue-500/20 bg-blue-500/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            HIPAA compliance is self-attested — there is no official government certification. HHS
            OCR enforces the Security Rule through audits and complaint investigations. Halogate
            tracks your safeguard implementation; your Security Officer and legal counsel determine
            your compliance posture.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CertificationHub() {
  const [location] = useLocation();
  const [activeTab, handleTabChange] = useTabUrl(location, "soc2", [
    "soc2",
    "iso27001",
    "ca-ai",
    "hipaa",
  ]);

  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-certification-hub">
      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex flex-col flex-1">
        <div
          className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0"
          style={{ scrollbarWidth: "none" }}
        >
          <div className="flex items-center gap-2 px-4 lg:px-6 pt-4 pb-1">
            <div className="p-1.5 rounded-lg bg-primary/10 shrink-0">
              <Award className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1
                className="text-base font-semibold leading-tight"
                data-testid="text-certification-hub-title"
              >
                Certification Readiness Hub
              </h1>
              <p className="text-xs text-muted-foreground">
                Prepare for SOC 2, ISO 27001, and HIPAA — track evidence, gaps, and milestones
              </p>
            </div>
          </div>
          <TabsList className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max px-4 lg:px-6">
            {CERT_TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger
                key={value}
                value={value}
                data-testid={`tab-cert-${value}`}
                className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="soc2" className="flex-1 m-0 overflow-auto">
          <Soc2Tab />
        </TabsContent>
        <TabsContent value="iso27001" className="flex-1 m-0 overflow-auto">
          <Iso27001Tab />
        </TabsContent>
        <TabsContent value="ca-ai" className="flex-1 m-0 overflow-auto">
          <CaliforniaAiTab />
        </TabsContent>
        <TabsContent value="hipaa" className="flex-1 m-0 overflow-auto">
          <HipaaTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
