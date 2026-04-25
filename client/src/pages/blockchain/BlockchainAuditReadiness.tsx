import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { fetchWithCsrf } from "@/lib/queryClient";
import {
  Shield,
  CheckCircle,
  Clock,
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  FileText,
  Code,
  TestTube,
  Lock,
  AlertCircle,
  Target,
  DollarSign,
  Calendar,
  Users,
  Zap,
  FileCheck,
  Download,
  ArrowLeft,
  ArrowRight,
  Star,
  Building2,
  Globe,
  Loader2,
  Package,
  HardDrive,
} from "lucide-react";

interface Auditor {
  id: string;
  name: string;
  logo: string;
  description: string;
  specialties: string[];
  turnaround: string;
  priceRange: string;
  formalVerification: boolean;
  aiPowered: boolean;
  bugBounty: boolean;
  chainSupport: string[];
  notableClients: string[];
  website: string;
  founded: number;
  auditsCompleted: string;
  assetsSecured: string;
}

interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  description: string;
  priority: "critical" | "high" | "medium" | "low";
  completed: boolean;
  evidenceRequired: string[];
}

interface RemediationItem {
  id: string;
  severity: "critical" | "high" | "medium" | "low" | "informational";
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "accepted_risk";
  auditor: string;
  cweId?: string;
  affectedContract?: string;
}

const auditors: Auditor[] = [
  {
    id: "certik",
    name: "CertiK",
    logo: "C",
    description: "Largest Web3 security provider with formal verification and",
    specialties: ["Formal Verification", "L1 Chain Audits", "DeFi", "AI Analysis"],
    turnaround: "Days to 2 weeks",
    priceRange: "$15,000 - $500,000+",
    formalVerification: true,
    aiPowered: true,
    bugBounty: true,
    chainSupport: ["Ethereum", "BNB Chain", "Polygon", "Solana", "Avalanche", "Cardano", "TON"],
    notableClients: ["Binance", "OKX", "Polygon", "Ripple", "Aptos"],
    website: "https://certik.com",
    founded: 2017,
    auditsCompleted: "5,000+",
    assetsSecured: "$600B+",
  },
  {
    id: "hacken",
    name: "Hacken",
    logo: "H",
    description: "Blockchain security with 45k+ researcher community and crowdsourced",
    specialties: ["Smart Contracts", "Bug Bounty", "Penetration Testing", "Compliance"],
    turnaround: "1-3 weeks",
    priceRange: "$10,000 - $200,000",
    formalVerification: false,
    aiPowered: true,
    bugBounty: true,
    chainSupport: ["Ethereum", "BNB Chain", "Polygon", "Avalanche", "Fantom"],
    notableClients: ["1inch", "Alchemy Pay", "VeChain"],
    website: "https://hacken.io",
    founded: 2017,
    auditsCompleted: "1,500+",
    assetsSecured: "$100B+",
  },
  {
    id: "quantstamp",
    name: "Quantstamp",
    logo: "Q",
    description: "Pioneer in automated smart contract auditing with deep",
    specialties: ["Ethereum", "DeFi Protocols", "Automated Analysis", "Economic Audits"],
    turnaround: "2-4 weeks",
    priceRange: "$20,000 - $300,000",
    formalVerification: true,
    aiPowered: true,
    bugBounty: false,
    chainSupport: ["Ethereum", "Polygon", "Solana", "BNB Chain"],
    notableClients: ["Compound", "MakerDAO", "Lido", "OpenSea"],
    website: "https://quantstamp.com",
    founded: 2017,
    auditsCompleted: "1,400+",
    assetsSecured: "$30B+",
  },
  {
    id: "openzeppelin",
    name: "OpenZeppelin",
    logo: "OZ",
    description: "Industry-standard smart contract libraries with expert security auditing",
    specialties: ["Contract Libraries", "Governance", "Upgrades", "Access Control"],
    turnaround: "3-6 weeks",
    priceRange: "$50,000 - $500,000+",
    formalVerification: true,
    aiPowered: false,
    bugBounty: false,
    chainSupport: ["Ethereum", "Polygon", "Arbitrum", "Optimism", "Base"],
    notableClients: ["Coinbase", "Compound", "Aave", "The Graph"],
    website: "https://openzeppelin.com",
    founded: 2015,
    auditsCompleted: "500+",
    assetsSecured: "$50B+",
  },
  {
    id: "hashlock",
    name: "Hashlock",
    logo: "HL",
    description: "Web3 security with regulatory compliance expertise (VARA, DORA)",
    specialties: ["VARA Compliance", "DORA", "Starknet/Cairo", "Tokenomics"],
    turnaround: "2-4 weeks",
    priceRange: "$15,000 - $150,000",
    formalVerification: false,
    aiPowered: true,
    bugBounty: false,
    chainSupport: ["Ethereum", "Starknet", "Bitcoin L2", "Polygon"],
    notableClients: ["Starknet projects", "Dubai VASPs"],
    website: "https://hashlock.com",
    founded: 2021,
    auditsCompleted: "200+",
    assetsSecured: "$5B+",
  },
];

const preAuditChecklist: ChecklistItem[] = [
  {
    id: "code-1",
    category: "Code Quality",
    title: "Static analysis completed",
    description: "Run Slither, Mythril, or Securify and document all",
    priority: "critical",
    completed: false,
    evidenceRequired: ["Static analysis report", "Remediation notes"],
  },
  {
    id: "code-2",
    category: "Code Quality",
    title: "Test coverage above 80%",
    description: "Unit tests, integration tests, and fuzz tests with",
    priority: "critical",
    completed: false,
    evidenceRequired: ["Coverage report", "Test suite documentation"],
  },
  {
    id: "code-3",
    category: "Code Quality",
    title: "NatSpec documentation complete",
    description: "All public/external functions documented with NatSpec comments",
    priority: "high",
    completed: false,
    evidenceRequired: ["Generated documentation"],
  },
  {
    id: "code-4",
    category: "Code Quality",
    title: "No compiler warnings",
    description: "Code compiles cleanly without warnings on latest stable",
    priority: "high",
    completed: false,
    evidenceRequired: ["Compilation logs"],
  },
  {
    id: "docs-1",
    category: "Documentation",
    title: "Architecture diagram",
    description: "Visual representation of contract interactions and data flows",
    priority: "critical",
    completed: false,
    evidenceRequired: ["Architecture diagram", "Data flow diagram"],
  },
  {
    id: "docs-2",
    category: "Documentation",
    title: "Threat model documented",
    description: "Known threats, attack vectors, and security assumptions",
    priority: "high",
    completed: false,
    evidenceRequired: ["Threat model document"],
  },
  {
    id: "docs-3",
    category: "Documentation",
    title: "Admin function documentation",
    description: "All privileged functions, their purpose, and access controls",
    priority: "high",
    completed: false,
    evidenceRequired: ["Admin function list", "Access control matrix"],
  },
  {
    id: "docs-4",
    category: "Documentation",
    title: "Deployment documentation",
    description: "Deployment scripts, configuration, and environment requirements",
    priority: "medium",
    completed: false,
    evidenceRequired: ["Deployment guide", "Configuration files"],
  },
  {
    id: "access-1",
    category: "Access Control",
    title: "Role-based access documented",
    description: "All roles, permissions, and their assignment process",
    priority: "critical",
    completed: false,
    evidenceRequired: ["Role matrix", "Permission documentation"],
  },
  {
    id: "access-2",
    category: "Access Control",
    title: "Multisig for admin functions",
    description: "Critical admin functions protected by multisig or timelock",
    priority: "high",
    completed: false,
    evidenceRequired: ["Multisig configuration", "Timelock parameters"],
  },
  {
    id: "access-3",
    category: "Access Control",
    title: "Upgrade mechanism reviewed",
    description: "Proxy patterns and upgrade paths documented and secured",
    priority: "high",
    completed: false,
    evidenceRequired: ["Upgrade documentation", "Proxy configuration"],
  },
  {
    id: "deps-1",
    category: "Dependencies",
    title: "Third-party library audit",
    description: "All imported libraries reviewed for known vulnerabilities",
    priority: "high",
    completed: false,
    evidenceRequired: ["Dependency list", "Vulnerability scan"],
  },
  {
    id: "deps-2",
    category: "Dependencies",
    title: "Oracle security review",
    description: "Price feed and oracle integration security assessment",
    priority: "critical",
    completed: false,
    evidenceRequired: ["Oracle documentation", "Manipulation analysis"],
  },
  {
    id: "test-1",
    category: "Testing",
    title: "Mainnet fork testing",
    description: "Contract tested on mainnet fork with real conditions",
    priority: "high",
    completed: false,
    evidenceRequired: ["Fork test results", "Integration test logs"],
  },
  {
    id: "test-2",
    category: "Testing",
    title: "Economic attack simulation",
    description: "Flash loan, sandwich, and MEV attack scenarios tested",
    priority: "critical",
    completed: false,
    evidenceRequired: ["Attack simulation results", "Mitigation documentation"],
  },
  {
    id: "ir-1",
    category: "Incident Response",
    title: "Emergency pause mechanism",
    description: "Circuit breaker or pause function implemented and tested",
    priority: "critical",
    completed: false,
    evidenceRequired: ["Pause function documentation", "Test results"],
  },
  {
    id: "ir-2",
    category: "Incident Response",
    title: "Incident response plan",
    description: "Documented procedures for security incidents",
    priority: "high",
    completed: false,
    evidenceRequired: ["Incident response playbook"],
  },
];

const sampleRemediations: RemediationItem[] = [
  {
    id: "rem-1",
    severity: "critical",
    title: "Reentrancy vulnerability in withdraw function",
    description: "The withdraw function does not follow checks-effects-interactions pattern",
    status: "resolved",
    auditor: "CertiK",
    cweId: "CWE-841",
    affectedContract: "Vault.sol",
  },
  {
    id: "rem-2",
    severity: "high",
    title: "Unchecked return value from external call",
    description: "External call return value not validated in swap",
    status: "in_progress",
    auditor: "CertiK",
    cweId: "CWE-252",
    affectedContract: "Router.sol",
  },
  {
    id: "rem-3",
    severity: "medium",
    title: "Missing zero address validation",
    description: "Constructor does not validate admin address is non-zero",
    status: "open",
    auditor: "CertiK",
    cweId: "CWE-20",
    affectedContract: "Token.sol",
  },
];

interface EvidenceItem {
  id: string;
  title: string;
  status: "ready" | "pending" | "missing";
  icon: typeof Code;
  size: string;
}

const evidenceItems: EvidenceItem[] = [
  { id: "source", title: "Source Code Repository", status: "ready", icon: Code, size: "2.4 MB" },
  { id: "tests", title: "Test Suite", status: "ready", icon: TestTube, size: "1.8 MB" },
  {
    id: "arch",
    title: "Architecture Documentation",
    status: "pending",
    icon: FileText,
    size: "0.5 MB",
  },
  { id: "threat", title: "Threat Model", status: "pending", icon: AlertTriangle, size: "0.3 MB" },
  { id: "deploy", title: "Deployment Configuration", status: "ready", icon: Zap, size: "0.2 MB" },
  { id: "access", title: "Access Control Matrix", status: "missing", icon: Lock, size: "0.1 MB" },
];

export function BlockchainAuditReadinessContent() {
  return <BlockchainAuditReadiness showHeader={false} />;
}

export default function BlockchainAuditReadiness({
  showHeader = true,
}: { showHeader?: boolean } = {}) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("comparison");
  const [checklist, setChecklist] = useState(preAuditChecklist);
  const [remediations, setRemediations] = useState(sampleRemediations);
  const [selectedAuditor, setSelectedAuditor] = useState<string | null>(null);
  const [evidenceDialogOpen, setEvidenceDialogOpen] = useState(false);
  const [isGeneratingPackage, setIsGeneratingPackage] = useState(false);

  const completedItems = checklist.filter((item) => item.completed).length;
  const totalItems = checklist.length;
  const readinessScore = Math.round((completedItems / totalItems) * 100);

  const toggleChecklistItem = (itemId: string) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, completed: !item.completed } : item)),
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "high":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-500 text-white";
      case "high":
        return "bg-orange-500 text-white";
      case "medium":
        return "bg-yellow-500 text-black";
      case "low":
        return "bg-blue-500 text-white";
      case "informational":
        return "bg-slate-500 text-white";
      default:
        return "bg-slate-500 text-white";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "resolved":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "in_progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "open":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "accepted_risk":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400";
    }
  };

  const categories = Array.from(new Set(checklist.map((item) => item.category)));

  const readyItems = evidenceItems.filter((item) => item.status === "ready");
  const pendingItems = evidenceItems.filter((item) => item.status === "pending");
  const missingItems = evidenceItems.filter((item) => item.status === "missing");

  const estimatedPackageSize = readyItems
    .reduce((acc, item) => {
      const sizeNum = parseFloat(item.size);
      return acc + sizeNum;
    }, 0)
    .toFixed(1);

  const handleExportChecklist = () => {
    toast({
      title: "Checklist Exported",
      description: "Pre-audit checklist exported as PDF.",
    });
  };

  const handleGenerateEvidencePackage = () => {
    setEvidenceDialogOpen(true);
  };

  const handleDownloadEvidencePackage = async () => {
    setIsGeneratingPackage(true);
    try {
      const response = await fetchWithCsrf("/api/blockchain-audit-readiness/evidence-package", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: readyItems.map((item) => item.id),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate evidence package");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `evidence-package-${new Date().toISOString().split("T")[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Evidence Package Downloaded",
        description: "Your audit evidence package has been downloaded successfully",
      });
      setEvidenceDialogOpen(false);
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to generate evidence package",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPackage(false);
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      {showHeader && (
        <div className="flex items-center justify-between gap-4 flex-wrap">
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
              <Link href="/">
                {" "}
                <ArrowLeft className="h-5 w-5" />{" "}
              </Link>
            </Button>{" "}
            <div>
              {" "}
              <h1 className="text-2xl font-semibold" data-testid="text-page-title">
                {" "}
                Blockchain Audit Readiness
              </h1>{" "}
              <p className="text-muted-foreground mt-1">
                Prepare for external smart contract security
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="flex gap-2 flex-wrap">
            {" "}
            <Button
              variant="outline"
              onClick={handleExportChecklist}
              data-testid="button-export-checklist"
            >
              {" "}
              <Download className="h-4 w-4 mr-2" /> Export Checklist
            </Button>{" "}
            <Button onClick={handleGenerateEvidencePackage} data-testid="button-generate-evidence">
              {" "}
              <FileCheck className="h-4 w-4 mr-2" /> Generate Evidence Package
            </Button>{" "}
          </div>{" "}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="card-readiness-score">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-primary/10">
                {" "}
                <Target className="h-5 w-5 text-primary" />{" "}
              </div>{" "}
              <div className="flex-1">
                {" "}
                <p className="text-sm text-muted-foreground">Readiness Score</p>{" "}
                <p className="text-2xl font-bold" data-testid="text-readiness-score">
                  {readinessScore}%
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <Progress value={readinessScore} className="mt-2" />{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-checklist-progress">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-green-500/10">
                {" "}
                <CheckCircle className="h-5 w-5 text-green-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Checklist Complete</p>{" "}
                <p className="text-2xl font-bold">
                  {completedItems}/{totalItems}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-critical-items">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-red-500/10">
                {" "}
                <AlertCircle className="h-5 w-5 text-red-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Critical Pending</p>{" "}
                <p className="text-2xl font-bold">
                  {" "}
                  {checklist.filter((i) => i.priority === "critical" && !i.completed).length}
                </p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-auditors-available">
          {" "}
          <CardContent className="p-4">
            {" "}
            <div className="flex items-center gap-3">
              {" "}
              <div className="p-2 rounded-lg bg-violet-500/10">
                {" "}
                <Shield className="h-5 w-5 text-violet-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Auditors Available</p>{" "}
                <p className="text-2xl font-bold">{auditors.length}</p>{" "}
              </div>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="comparison" data-testid="tab-comparison">
            Auditor Comparison
          </TabsTrigger>{" "}
          <TabsTrigger value="checklist" data-testid="tab-checklist">
            Pre-Audit Checklist
          </TabsTrigger>{" "}
          <TabsTrigger value="evidence" data-testid="tab-evidence">
            Evidence Builder
          </TabsTrigger>{" "}
          <TabsTrigger value="remediation" data-testid="tab-remediation">
            Remediation Tracker
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="comparison" className="space-y-4">
          {" "}
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {" "}
            {auditors.map((auditor) => (
              <Card
                key={auditor.id}
                className={selectedAuditor === auditor.id ? "ring-2 ring-primary" : ""}
                data-testid={`card-auditor-${auditor.id}`}
              >
                {" "}
                <CardHeader className="pb-2">
                  {" "}
                  <div className="flex items-start justify-between gap-2">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                        {" "}
                        {auditor.logo}
                      </div>{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-lg">{auditor.name}</CardTitle>{" "}
                        <p className="text-xs text-muted-foreground">
                          Founded {auditor.founded}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => window.open(auditor.website, "_blank")}
                      data-testid={`button-visit-${auditor.id}`}
                    >
                      {" "}
                      <ExternalLink className="h-4 w-4" />{" "}
                    </Button>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent className="space-y-4">
                  {" "}
                  <p className="text-sm text-muted-foreground">{auditor.description}</p>{" "}
                  <div className="flex flex-wrap gap-1">
                    {" "}
                    {auditor.specialties.slice(0, 4).map((specialty) => (
                      <Badge key={specialty} variant="secondary" className="text-xs">
                        {" "}
                        {specialty}
                      </Badge>
                    ))}
                  </div>{" "}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Clock className="h-4 w-4 text-muted-foreground" />{" "}
                      <span>{auditor.turnaround}</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="text-xs">{auditor.priceRange}</span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex flex-wrap gap-2">
                    {" "}
                    {auditor.formalVerification && (
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        {" "}
                        Formal Verification
                      </Badge>
                    )}
                    {auditor.aiPowered && (
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                        {" "}
                        AI-Powered
                      </Badge>
                    )}
                    {auditor.bugBounty && (
                      <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                        {" "}
                        Bug Bounty
                      </Badge>
                    )}
                  </div>{" "}
                  <div className="text-xs text-muted-foreground space-y-1">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <FileCheck className="h-3 w-3" />{" "}
                      <span>{auditor.auditsCompleted} audits completed</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <Shield className="h-3 w-3" />{" "}
                      <span>{auditor.assetsSecured} assets secured</span>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex gap-2">
                    {" "}
                    <Button
                      variant={selectedAuditor === auditor.id ? "default" : "outline"}
                      className="flex-1"
                      onClick={() => setSelectedAuditor(auditor.id)}
                      data-testid={`button-select-${auditor.id}`}
                    >
                      {" "}
                      {selectedAuditor === auditor.id ? "Selected" : "Select Auditor"}
                    </Button>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
          {selectedAuditor && (
            <Card className="bg-primary/5 border-primary/20">
              {" "}
              <CardContent className="p-4">
                {" "}
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <CheckCircle className="h-5 w-5 text-primary" />{" "}
                    <div>
                      {" "}
                      <p className="font-medium">
                        {" "}
                        {auditors.find((a) => a.id === selectedAuditor)?.name} selected
                      </p>{" "}
                      <p className="text-sm text-muted-foreground">
                        Complete the pre-audit checklist to prepare
                      </p>{" "}
                    </div>{" "}
                  </div>{" "}
                  <Button
                    onClick={() => setActiveTab("checklist")}
                    data-testid="button-go-to-checklist"
                  >
                    {" "}
                    Go to Checklist
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </Button>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </TabsContent>{" "}
        <TabsContent value="checklist" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Pre-Audit Checklist</CardTitle>{" "}
              <CardDescription>Complete these items before engaging an</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <Accordion type="multiple" defaultValue={categories}>
                {" "}
                {categories.map((category) => {
                  const categoryItems = checklist.filter((item) => item.category === category);
                  const categoryCompleted = categoryItems.filter((item) => item.completed).length;

                  return (
                    <AccordionItem key={category} value={category}>
                      {" "}
                      <AccordionTrigger className="hover:no-underline">
                        {" "}
                        <div className="flex items-center justify-between gap-4 flex-1 pr-4">
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            {category === "Code Quality" && <Code className="h-4 w-4" />}
                            {category === "Documentation" && <FileText className="h-4 w-4" />}
                            {category === "Access Control" && <Lock className="h-4 w-4" />}
                            {category === "Dependencies" && <Building2 className="h-4 w-4" />}
                            {category === "Testing" && <TestTube className="h-4 w-4" />}
                            {category === "Incident Response" && (
                              <AlertTriangle className="h-4 w-4" />
                            )}
                            <span className="font-medium">{category}</span>{" "}
                          </div>{" "}
                          <Badge variant="secondary">
                            {" "}
                            {categoryCompleted}/{categoryItems.length}
                          </Badge>{" "}
                        </div>
                      </AccordionTrigger>{" "}
                      <AccordionContent>
                        {" "}
                        <div className="space-y-3 pt-2">
                          {" "}
                          {categoryItems.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-start gap-3 p-3 rounded-lg border"
                              data-testid={`checklist-item-${item.id}`}
                            >
                              {" "}
                              <Checkbox
                                id={item.id}
                                checked={item.completed}
                                onCheckedChange={() => toggleChecklistItem(item.id)}
                                data-testid={`checkbox-${item.id}`}
                              />{" "}
                              <div className="flex-1 min-w-0">
                                {" "}
                                <div className="flex items-center gap-2 flex-wrap">
                                  {" "}
                                  <Label
                                    htmlFor={item.id}
                                    className={`font-medium cursor-pointer ${
                                      item.completed ? "line-through text-muted-foreground" : ""
                                    }`}
                                  >
                                    {" "}
                                    {item.title}
                                  </Label>{" "}
                                  <Badge className={getPriorityColor(item.priority)}>
                                    {" "}
                                    {item.priority}
                                  </Badge>{" "}
                                </div>{" "}
                                <p className="text-sm text-muted-foreground mt-1">
                                  {" "}
                                  {item.description}
                                </p>{" "}
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {" "}
                                  {item.evidenceRequired.map((evidence) => (
                                    <Badge key={evidence} variant="outline" className="text-xs">
                                      {" "}
                                      {evidence}
                                    </Badge>
                                  ))}
                                </div>{" "}
                              </div>{" "}
                            </div>
                          ))}
                        </div>{" "}
                      </AccordionContent>{" "}
                    </AccordionItem>
                  );
                })}
              </Accordion>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="evidence" className="space-y-4">
          {" "}
          <div className="grid gap-4 lg:grid-cols-2">
            {" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Evidence Package Builder</CardTitle>{" "}
                <CardDescription>Compile documentation and artifacts</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  {[
                    { id: "source", title: "Source Code Repository", status: "ready", icon: Code },
                    {
                      id: "tests",
                      title: "Test Suite & Coverage Report",
                      status: "ready",
                      icon: TestTube,
                    },
                    {
                      id: "arch",
                      title: "Architecture Documentation",
                      status: "pending",
                      icon: FileText,
                    },
                    { id: "threat", title: "Threat Model", status: "pending", icon: AlertTriangle },
                    { id: "deploy", title: "Deployment Configuration", status: "ready", icon: Zap },
                    { id: "access", title: "Access Control Matrix", status: "missing", icon: Lock },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 p-3 rounded-lg border"
                      data-testid={`evidence-item-${item.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <item.icon className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="font-medium">{item.title}</span>{" "}
                      </div>{" "}
                      <Badge
                        className={
                          item.status === "ready"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : item.status === "pending"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        }
                      >
                        {" "}
                        {item.status}
                      </Badge>{" "}
                    </div>
                  ))}
                </div>{" "}
                <Button
                  className="w-full"
                  onClick={handleGenerateEvidencePackage}
                  data-testid="button-compile-package"
                >
                  {" "}
                  <FileCheck className="h-4 w-4 mr-2" /> Compile Evidence Package
                </Button>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card>
              {" "}
              <CardHeader>
                {" "}
                <CardTitle>Estimated Timeline</CardTitle>{" "}
                <CardDescription>Based on your readiness score and</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <div className="space-y-3">
                  {" "}
                  {[
                    {
                      id: "prep",
                      phase: "Pre-Audit Preparation",
                      weeks: "1-2 weeks",
                      status: "in_progress",
                    },
                    {
                      id: "engage",
                      phase: "Auditor Engagement",
                      weeks: "1 week",
                      status: "pending",
                    },
                    { id: "exec", phase: "Audit Execution", weeks: "2-4 weeks", status: "pending" },
                    {
                      id: "remediate",
                      phase: "Remediation Period",
                      weeks: "1-2 weeks",
                      status: "pending",
                    },
                    {
                      id: "final",
                      phase: "Re-Audit & Final Report",
                      weeks: "1 week",
                      status: "pending",
                    },
                  ].map((item, index) => (
                    <div
                      key={item.phase}
                      className="flex items-center gap-4 p-3 rounded-lg border"
                      data-testid={`timeline-phase-${item.id}`}
                    >
                      {" "}
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                        {" "}
                        {index + 1}
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <p className="font-medium">{item.phase}</p>{" "}
                        <p className="text-sm text-muted-foreground">{item.weeks}</p>{" "}
                      </div>{" "}
                      <Badge className={getStatusColor(item.status)}>
                        {" "}
                        {(item.status || "unknown").replace("_", " ")}
                      </Badge>{" "}
                    </div>
                  ))}
                </div>{" "}
                <div className="p-4 rounded-lg bg-muted/50">
                  {" "}
                  <div className="flex items-center justify-between gap-4">
                    {" "}
                    <div>
                      {" "}
                      <p className="font-medium">Total Estimated Time</p>{" "}
                      <p className="text-sm text-muted-foreground">
                        From start to final report
                      </p>{" "}
                    </div>{" "}
                    <p className="text-2xl font-bold">6-10 weeks</p>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </TabsContent>{" "}
        <TabsContent value="remediation" className="space-y-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                {" "}
                <div>
                  {" "}
                  <CardTitle>Remediation Tracker</CardTitle>{" "}
                  <CardDescription>Track audit findings and their remediation</CardDescription>{" "}
                </div>{" "}
                <div className="flex gap-2">
                  {" "}
                  <Badge className="bg-red-500 text-white">
                    {" "}
                    {remediations.filter((r) => r.status === "open").length} Open
                  </Badge>{" "}
                  <Badge className="bg-blue-500 text-white">
                    {" "}
                    {remediations.filter((r) => r.status === "in_progress").length} In Progress
                  </Badge>{" "}
                  <Badge className="bg-green-500 text-white">
                    {" "}
                    {remediations.filter((r) => r.status === "resolved").length} Resolved
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-3">
                {" "}
                {remediations.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-lg border space-y-3"
                    data-testid={`remediation-item-${item.id}`}
                  >
                    {" "}
                    <div className="flex items-start justify-between gap-4">
                      {" "}
                      <div className="flex items-start gap-3">
                        {" "}
                        <Badge className={getSeverityColor(item.severity)}>
                          {" "}
                          {(item.severity || "unknown").toUpperCase()}
                        </Badge>{" "}
                        <div>
                          {" "}
                          <p className="font-medium">{item.title}</p>{" "}
                          <p className="text-sm text-muted-foreground mt-1">
                            {" "}
                            {item.description}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <Badge className={getStatusColor(item.status)}>
                        {" "}
                        {(item.status || "unknown").replace("_", " ")}
                      </Badge>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      {" "}
                      {item.cweId && (
                        <span className="flex items-center gap-1">
                          {" "}
                          <Code className="h-3 w-3" /> {item.cweId}
                        </span>
                      )}
                      {item.affectedContract && (
                        <span className="flex items-center gap-1">
                          {" "}
                          <FileText className="h-3 w-3" /> {item.affectedContract}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        {" "}
                        <Shield className="h-3 w-3" /> {item.auditor}
                      </span>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      <Card className="bg-gradient-to-r from-violet-500/10 to-purple-500/10 border-violet-500/20">
        {" "}
        <CardContent className="p-6">
          {" "}
          <div className="flex items-center justify-between gap-6 flex-wrap">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <div className="p-3 rounded-lg bg-violet-500/20">
                {" "}
                <Shield className="h-6 w-6 text-violet-500" />{" "}
              </div>{" "}
              <div>
                {" "}
                <h3 className="font-semibold text-lg">What Makes Halogate Different?</h3>{" "}
                <p className="text-muted-foreground">Auditors audit your code</p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex flex-wrap gap-4">
              {" "}
              <div className="text-center">
                {" "}
                <p className="text-2xl font-bold text-violet-500">Pre-Audit</p>{" "}
                <p className="text-xs text-muted-foreground">Governance & Controls</p>{" "}
              </div>{" "}
              <div className="text-center">
                {" "}
                <p className="text-2xl font-bold text-violet-500">Continuous</p>{" "}
                <p className="text-xs text-muted-foreground">Compliance Monitoring</p>{" "}
              </div>{" "}
              <div className="text-center">
                {" "}
                <p className="text-2xl font-bold text-violet-500">Internal</p>{" "}
                <p className="text-xs text-muted-foreground">Policy & Training</p>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={evidenceDialogOpen} onOpenChange={setEvidenceDialogOpen}>
        {" "}
        <DialogContent className="max-w-2xl" data-testid="dialog-evidence-package">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle className="flex items-center gap-2">
              {" "}
              <Package className="h-5 w-5" /> Generate Evidence Package
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Compile your audit evidence into a downloadable ZIP package for external auditors.
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="space-y-4">
            {" "}
            <div className="space-y-2">
              {" "}
              <h4 className="text-sm font-medium flex items-center gap-2">
                {" "}
                <CheckCircle className="h-4 w-4 text-green-500" /> Ready for Inclusion (
                {readyItems.length} items)
              </h4>{" "}
              <div className="space-y-2">
                {" "}
                {readyItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 p-3 rounded-lg border bg-green-50/50 dark:bg-green-900/10"
                    data-testid={`evidence-dialog-item-${item.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <item.icon className="h-4 w-4 text-muted-foreground" />{" "}
                      <span className="font-medium">{item.title}</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      <span className="text-sm text-muted-foreground">{item.size}</span>{" "}
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        {" "}
                        Ready
                      </Badge>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>{" "}
            </div>{" "}
            {(pendingItems.length > 0 || missingItems.length > 0) && (
              <div className="space-y-2">
                {" "}
                <h4 className="text-sm font-medium flex items-center gap-2">
                  {" "}
                  <AlertTriangle className="h-4 w-4 text-yellow-500" /> Not Included (
                  {pendingItems.length + missingItems.length} items)
                </h4>{" "}
                <div className="space-y-2">
                  {" "}
                  {pendingItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 p-3 rounded-lg border bg-yellow-50/50 dark:bg-yellow-900/10"
                      data-testid={`evidence-dialog-item-${item.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <item.icon className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="font-medium">{item.title}</span>{" "}
                      </div>{" "}
                      <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                        {" "}
                        Pending
                      </Badge>{" "}
                    </div>
                  ))}
                  {missingItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 p-3 rounded-lg border bg-red-50/50 dark:bg-red-900/10"
                      data-testid={`evidence-dialog-item-${item.id}`}
                    >
                      {" "}
                      <div className="flex items-center gap-3">
                        {" "}
                        <item.icon className="h-4 w-4 text-muted-foreground" />{" "}
                        <span className="font-medium">{item.title}</span>{" "}
                      </div>{" "}
                      <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                        {" "}
                        Missing
                      </Badge>{" "}
                    </div>
                  ))}
                </div>{" "}
                <p className="text-sm text-muted-foreground flex items-center gap-2 p-2 rounded-lg bg-muted/50">
                  {" "}
                  <AlertCircle className="h-4 w-4" /> Complete pending/missing items to include them
                  in the package.
                </p>{" "}
              </div>
            )}
            <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/50">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <HardDrive className="h-5 w-5 text-muted-foreground" />{" "}
                <div>
                  {" "}
                  <p className="font-medium">Estimated Package Size</p>{" "}
                  <p className="text-sm text-muted-foreground">Based on ready items only</p>{" "}
                </div>{" "}
              </div>{" "}
              <p className="text-2xl font-bold" data-testid="text-estimated-size">
                {estimatedPackageSize} MB
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <DialogFooter className="gap-2">
            {" "}
            <Button
              variant="outline"
              onClick={() => setEvidenceDialogOpen(false)}
              disabled={isGeneratingPackage}
              data-testid="button-cancel-evidence"
            >
              {" "}
              Cancel
            </Button>{" "}
            <Button
              onClick={handleDownloadEvidencePackage}
              disabled={isGeneratingPackage || readyItems.length === 0}
              data-testid="button-download-evidence"
            >
              {" "}
              {isGeneratingPackage ? (
                <>
                  {" "}
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  {" "}
                  <Download className="h-4 w-4 mr-2" /> Generate & Download
                </>
              )}
            </Button>{" "}
          </DialogFooter>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
