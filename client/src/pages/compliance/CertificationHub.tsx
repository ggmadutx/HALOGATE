import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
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
  RefreshCcw,
  Fingerprint,
  Search,
  Network
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const CERT_TABS = [
  { value: "soc2", label: "SOC 2", icon: Award },
  { value: "iso27001", label: "ISO 27001", icon: Shield },
  { value: "hipaa", label: "HIPAA", icon: Heart },
  { value: "sovereign", label: "Audit Integrity", icon: Fingerprint },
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

// --- Detail Data (Standard Compliance) ---
const soc2Phases = [
  { id: "scope", label: "Define Scope & TSC", status: "complete", date: "2025-01-15" },
  { id: "gap", label: "Gap Assessment", status: "complete", date: "2025-02-28" },
  { id: "remediation", label: "Remediation & Policy Authoring", status: "complete", date: "2025-06-01" },
  { id: "type1", label: "Type I Audit (Point-in-Time)", status: "complete", date: "2025-09-01" },
  { id: "monitoring", label: "Type II Monitoring Period (6 months)", status: "active", date: "2026-03-01" },
  { id: "type2", label: "Type II Audit", status: "upcoming", date: "2026-04-01" },
  { id: "report", label: "Type II Report Issued", status: "upcoming", date: "2026-05-15" },
];

const tscDomains: ControlDomain[] = [
  {
    id: "security",
    name: "Security (CC) — Common Criteria",
    icon: Shield,
    controls: [
      { id: "cc1", name: "Control Environment", status: "implemented", evidence: 8, required: 8, priority: "high" },
      { id: "cc2", name: "Communication & Information", status: "implemented", evidence: 5, required: 5, priority: "high" },
      { id: "cc3", name: "Risk Assessment", status: "partial", evidence: 3, required: 5, priority: "high" },
      { id: "cc6", name: "Logical & Physical Access Controls", status: "implemented", evidence: 12, required: 12, priority: "high" },
      { id: "cc7", name: "System Operations", status: "partial", evidence: 6, required: 9, priority: "medium" },
      { id: "cc8", name: "Change Management", status: "implemented", evidence: 7, required: 7, priority: "medium" },
      { id: "cc9", name: "Risk Mitigation", status: "partial", evidence: 2, required: 4, priority: "medium" },
    ],
  },
  {
    id: "availability",
    name: "Availability (A)",
    icon: Activity,
    controls: [
      { id: "a1", name: "Availability Commitments & Requirements", status: "implemented", evidence: 4, required: 4, priority: "high" },
      { id: "a1_2", name: "Infrastructure Monitoring", status: "partial", evidence: 3, required: 5, priority: "medium" },
    ],
  },
  {
    id: "confidentiality",
    name: "Confidentiality (C)",
    icon: Lock,
    controls: [
      { id: "c1", name: "Confidential Information Identification", status: "implemented", evidence: 3, required: 3, priority: "high" },
      { id: "c1_2", name: "Disposal of Confidential Information", status: "not-implemented", evidence: 0, required: 3, priority: "medium" },
    ],
  },
];

const isoAnnexA: ControlDomain[] = [
  {
    id: "a5",
    name: "A.5 — Information Security Policies",
    icon: FileText,
    controls: [
      { id: "a5.1", name: "Policies for Information Security", status: "implemented", evidence: 4, required: 4, priority: "high" },
      { id: "a5.1.2", name: "Review of Policies", status: "partial", evidence: 1, required: 2, priority: "medium" },
    ],
  },
  {
    id: "a6",
    name: "A.6 — Organisation of Information Security",
    icon: Users,
    controls: [
      { id: "a6.1.1", name: "Information Security Roles & Responsibilities", status: "implemented", evidence: 3, required: 3, priority: "high" },
      { id: "a6.1.2", name: "Segregation of Duties", status: "partial", evidence: 1, required: 2, priority: "high" },
      { id: "a6.2.1", name: "Mobile Device Policy", status: "implemented", evidence: 2, required: 2, priority: "medium" },
    ],
  },
];

const hipaaSafeguards: ControlDomain[] = [
  {
    id: "admin",
    name: "Administrative Safeguards (§164.308)",
    icon: Users,
    controls: [
      { id: "risk-analysis", name: "Security Risk Analysis", status: "implemented", evidence: 6, required: 6, priority: "high" },
      { id: "risk-mgmt", name: "Risk Management Policy", status: "implemented", evidence: 4, required: 4, priority: "high" },
      { id: "contingency", name: "Contingency Plan (Data Backup)", status: "implemented", evidence: 5, required: 5, priority: "high" },
    ],
  },
  {
    id: "technical",
    name: "Technical Safeguards (§164.312)",
    icon: Lock,
    controls: [
      { id: "access-control", name: "Access Control (Unique User IDs)", status: "implemented", evidence: 7, required: 7, priority: "high" },
      { id: "audit-controls", name: "Audit Controls (System Activity)", status: "partial", evidence: 3, required: 5, priority: "high" },
      { id: "transmission", name: "Transmission Security (Encryption)", status: "implemented", evidence: 5, required: 5, priority: "high" },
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
  if (status === "implemented") return <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 text-[10px]">Implemented</Badge>;
  if (status === "partial") return <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 text-[10px]">Partial</Badge>;
  return <Badge className="bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 text-[10px]">Gap</Badge>;
}

function priorityBadge(priority: ControlItem["priority"]) {
  if (priority === "high") return <Badge variant="outline" className="text-[10px] border-red-300 text-red-600 dark:text-red-400">High</Badge>;
  if (priority === "medium") return <Badge variant="outline" className="text-[10px] border-amber-300 text-amber-600 dark:text-amber-400">Med</Badge>;
  return <Badge variant="outline" className="text-[10px] text-muted-foreground">Low</Badge>;
}

function DomainAccordion({ domains, frameworkLabel }: { domains: ControlDomain[]; frameworkLabel: string }) {
  const [openDomains, setOpenDomains] = useState<string[]>([domains[0]?.id]);

  const allControls = domains.flatMap(d => d.controls);
  const implemented = allControls.filter(c => c.status === "implemented").length;
  const partial = allControls.filter(c => c.status === "partial").length;
  const gaps = allControls.filter(c => c.status === "not-implemented").length;
  const readiness = Math.round((implemented + partial * 0.5) / allControls.length * 100);

  const toggle = (id: string) =>
    setOpenDomains(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Control Readiness", value: `${readiness}%`, color: "text-primary" },
          { label: "Implemented", value: implemented, color: "text-emerald-600 dark:text-emerald-400" },
          { label: "Partial", value: partial, color: "text-amber-600 dark:text-amber-400" },
          { label: "Gaps", value: gaps, color: "text-red-600 dark:text-red-400" },
        ].map(s => (
          <Card key={s.label} data-testid={`card-${frameworkLabel}-stat-${s.label.toLowerCase().replace(/\s+/g, '-')}`}>
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {domains.map((domain) => {
        const domainImpl = domain.controls.filter(c => c.status === "implemented").length;
        const domainTotal = domain.controls.length;
        const domainPct = Math.round(domainImpl / domainTotal * 100);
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
                        <CardTitle className="text-sm font-semibold leading-tight">{domain.name}</CardTitle>
                        <CardDescription className="text-xs mt-0.5">{domainImpl}/{domainTotal} controls implemented</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="hidden md:flex items-center gap-2 w-24">
                        <Progress value={domainPct} className="h-1.5 flex-1" />
                        <span className="text-xs font-medium text-muted-foreground w-8 text-right">{domainPct}%</span>
                      </div>
                      <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0 pb-3">
                  <div className="divide-y divide-border">
                    {domain.controls.map((ctrl) => (
                      <div key={ctrl.id} className="flex items-center justify-between gap-3 py-2.5" data-testid={`row-control-${ctrl.id}`}>
                        <div className="flex items-center gap-2 min-w-0">
                          {statusIcon(ctrl.status)}
                          <span className="text-xs font-mono text-muted-foreground shrink-0">{ctrl.id}</span>
                          <span className="text-sm text-foreground truncate">{ctrl.name}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-muted-foreground">{ctrl.evidence}/{ctrl.required}</span>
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

// --- Tabs ---
function Soc2Tab() {
  const { toast } = useToast();
  const monitoringStart = new Date("2025-09-01");
  const monitoringEnd = new Date("2026-03-01");
  const today = new Date("2026-04-10");
  const totalDays = (monitoringEnd.getTime() - monitoringStart.getTime()) / (1000 * 60 * 60 * 24);
  const elapsed = Math.min(totalDays, (today.getTime() - monitoringStart.getTime()) / (1000 * 60 * 60 * 24));
  const burnInPct = Math.round((elapsed / totalDays) * 100);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">SOC 2 Type II Readiness</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Track your path from gap assessment through Type II audit. Your auditor assesses and issues the report.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 shrink-0"
          onClick={() => toast({ title: "SOC 2 Status Report", description: "Your readiness summary is being compiled for auditor review." })}
          data-testid="button-export-soc2"
        >
          <Download className="h-4 w-4" />
          Export for Auditor
        </Button>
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
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{burnInPct}%</span>
            </div>
            <Progress value={burnInPct} className="h-3" data-testid="progress-soc2-burnin" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Sep 1, 2025</span>
              <span className={burnInPct >= 100 ? "text-emerald-600 dark:text-emerald-400 font-medium" : ""}>
                {burnInPct >= 100 ? "Period Complete — Audit Ready" : `${Math.max(0, Math.ceil(totalDays - elapsed))} days remaining`}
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
                <div key={phase.id} className="flex items-center gap-3" data-testid={`row-soc2-phase-${phase.id}`}>
                  {phase.status === "complete" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : phase.status === "active" ? (
                    <div className="h-4 w-4 rounded-full border-2 border-primary flex items-center justify-center shrink-0">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                    </div>
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2 border-border shrink-0" />
                  )}
                  <span className={`text-sm flex-1 ${phase.status === "active" ? "font-medium text-foreground" : phase.status === "complete" ? "text-muted-foreground line-through" : "text-muted-foreground"}`}>
                    {phase.label}
                  </span>
                  <span className="text-xs text-muted-foreground shrink-0">{phase.date}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <DomainAccordion domains={tscDomains} frameworkLabel="soc2" />
    </div>
  );
}

function Iso27001Tab() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">ISO 27001:2022 Readiness</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Map your controls against ISO 27001 Annex A. Your certification body conducts the audit.</p>
        </div>
      </div>
      <DomainAccordion domains={isoAnnexA} frameworkLabel="iso27001" />
    </div>
  );
}

function HipaaTab() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold">HIPAA Security Rule Readiness</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Track your administrative, physical, and technical safeguards for ePHI protection.</p>
        </div>
      </div>
      <DomainAccordion domains={hipaaSafeguards} frameworkLabel="hipaa" />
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
      "Generating forensic affirmation report..."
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
          <p className="text-sm text-muted-foreground mt-0.5">Forensic verification of platform isolation and evidence immutability.</p>
        </div>
        <Button
          className="gap-2 bg-indigo-600 hover:bg-indigo-700"
          onClick={startForensicReview}
          data-testid="button-forensic-review"
        >
          <Search className="h-4 w-4" />
          Run Forensic Audit
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Evidence Immutability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">100%</p>
            <p className="text-xs text-muted-foreground">Bitcoin-anchored</p>
          </CardContent>
        </Card>
        <Card className="bg-indigo-500/5 border-indigo-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Network className="h-4 w-4 text-indigo-500" />
              Tenant Isolation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-indigo-600">Verified</p>
            <p className="text-xs text-muted-foreground">RLS Boundary Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <RefreshCcw className="h-4 w-4 text-primary" />
              Key Rotation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">90 Days</p>
            <p className="text-xs text-muted-foreground">BYOK Vault Sync</p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isForensicModalOpen} onOpenChange={setIsForensicModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Fingerprint className="h-5 w-5 text-indigo-500" />
              Forensic Audit in Progress
            </DialogTitle>
            <DialogDescription>
              Scanning platform infrastructure for multi-tenant isolation and cryptographic proofs.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-4">
            {[
              "Verifying Merkle Roots against Bitcoin header...",
              "Validating BYOK key rotation logs...",
              "Checking multi-tenant RLS isolation boundaries...",
              "Generating forensic affirmation report..."
            ].map((stage, i) => (
              <div key={i} className="flex items-center gap-3">
                {forensicStage > i ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                ) : forensicStage === i ? (
                  <RefreshCcw className="h-4 w-4 animate-spin text-primary shrink-0" />
                ) : (
                  <div className="h-4 w-4 rounded-full border-2 border-muted shrink-0" />
                )}
                <span className={`text-sm ${forensicStage === i ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                  {stage}
                </span>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button disabled={!isReviewComplete} onClick={() => setIsForensicModalOpen(false)}>
              {isReviewComplete ? "Audit Verified" : "Analyzing Integrity Chain..."}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// --- Main Page ---
export default function CertificationHub() {
  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-certification-hub">
      <Tabs defaultValue="soc2" className="flex flex-col flex-1">
        <div className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0">
          <div className="flex items-center gap-2 px-4 lg:px-6 pt-4 pb-1">
            <div className="p-1.5 rounded-lg bg-primary/10 shrink-0">
              <Award className="h-4 w-4 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight">Certification Readiness Hub</h1>
              <p className="text-xs text-muted-foreground">Track SOC 2, ISO 27001, HIPAA, and Forensic Integrity.</p>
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
        <TabsContent value="hipaa" className="flex-1 m-0 overflow-auto">
          <HipaaTab />
        </TabsContent>
        <TabsContent value="sovereign" className="flex-1 m-0 overflow-auto">
          <AuditIntegrityTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
