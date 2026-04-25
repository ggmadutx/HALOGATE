import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  FileText,
  ClipboardList,
  Database,
  Building2,
  Shield,
  AlertTriangle,
  FileSpreadsheet,
  Scale,
  Zap,
  Calendar,
  Users,
  Activity,
  Settings,
  Link as LinkIcon,
  Eye,
  Globe,
  Lock,
  CheckCircle2,
  Fingerprint,
  Hash,
  Blocks,
  Landmark,
  Key,
} from "lucide-react";
import { InteractiveDemoPreview } from "@/components/public/InteractiveDemoPreview";

interface Demo {
  id: string;
  title: string;
  description: string;
  icon: typeof FileText;
  path: string;
  category:
    | "core-automation"
    | "risk-management"
    | "compliance-tools"
    | "enterprise-integration"
    | "banking-compliance";
  track: "traditional" | "blockchain" | "both" | "banking";
}

const demos: Demo[] = [
  {
    id: "automated-program",
    title: "Automated Privacy Program",
    description: "Generate a complete, audit-ready privacy program with 17+",
    icon: Zap,
    path: "/demos/automated-program",
    category: "core-automation",
    track: "both",
  },
  {
    id: "policy-generation",
    title: "AI Policy Generation",
    description: "Watch AI create customized privacy policies with auto-filled",
    icon: FileText,
    path: "/demos/policy-generation",
    category: "core-automation",
    track: "both",
  },
  {
    id: "data-inventory",
    title: "Data Asset Mapping",
    description: "Discover and classify PII",
    icon: Database,
    path: "/demos/data-inventory",
    category: "core-automation",
    track: "both",
  },
  {
    id: "third-party-risk",
    title: "Vendor Risk Management",
    description: "Onboard and continuously monitor third-party vendors with risk",
    icon: Building2,
    path: "/demos/third-party-risk",
    category: "risk-management",
    track: "traditional",
  },
  {
    id: "dsar-automation",
    title: "DSAR Automation",
    description: "Automate data subject access requests with identity verification,",
    icon: Users,
    path: "/demos/dsar-automation",
    category: "risk-management",
    track: "traditional",
  },
  {
    id: "incident-response",
    title: "Breach Response Workflow",
    description: "Simulate a data breach with automated severity assessment,",
    icon: AlertTriangle,
    path: "/demos/incident-response",
    category: "risk-management",
    track: "both",
  },
  {
    id: "regulatory-collision",
    title: "Multi-Regulation Conflict Resolution",
    description: "Detect conflicts",
    icon: Scale,
    path: "/demos/regulatory-collision",
    category: "risk-management",
    track: "both",
  },
  {
    id: "compliance-assessment",
    title: "Compliance Gap Analysis",
    description: "Assess your privacy posture with automated questionnaires, risk",
    icon: ClipboardList,
    path: "/demos/compliance-assessment",
    category: "compliance-tools",
    track: "both",
  },
  {
    id: "consent-center",
    title: "Consent Management",
    description: "Configure consent purposes, sync preferences",
    icon: Shield,
    path: "/demos/consent-management",
    category: "compliance-tools",
    track: "traditional",
  },
  {
    id: "audit-report",
    title: "Audit Documentation",
    description: "Generate compliance reports with data aggregation, statistics, and",
    icon: FileSpreadsheet,
    path: "/demos/audit-report",
    category: "compliance-tools",
    track: "both",
  },
  {
    id: "capacity-dashboard",
    title: "Capacity Dashboard",
    description: "Monitor team workload, resource allocation, and operational capacity",
    icon: Activity,
    path: "/demos/capacity-dashboard",
    category: "enterprise-integration",
    track: "both",
  },
  {
    id: "live-anchoring",
    title: "Live Blockchain Anchoring",
    description: "Anchor real compliance evidence on public blockchains",
    icon: LinkIcon,
    path: "/demos/live-anchoring",
    category: "enterprise-integration",
    track: "blockchain",
  },
  {
    id: "wallet-screening",
    title: "Wallet Screening & Travel Rule",
    description: "Screen wallet addresses against sanctions lists and automate",
    icon: Shield,
    path: "/demos/wallet-screening",
    category: "compliance-tools",
    track: "blockchain",
  },
  {
    id: "smart-contract-audit",
    title: "Smart Contract Security Controls",
    description: "Assess smart contract risk with automated security reviews,",
    icon: Settings,
    path: "/demos/smart-contract-audit",
    category: "risk-management",
    track: "blockchain",
  },
  {
    id: "occ-custody",
    title: "OCC Digital Asset Custody Readiness",
    description: "Prove custody readiness under OCC Interpretive Letters with",
    icon: Landmark,
    path: "/demos/occ-custody-readiness",
    category: "banking-compliance",
    track: "banking",
  },
  {
    id: "bank-crypto",
    title: "Bank Crypto Integration Assessment",
    description: "readiness assessment for traditional banks adding digital asset",
    icon: Building2,
    path: "/demos/bank-crypto-integration",
    category: "banking-compliance",
    track: "banking",
  },
  {
    id: "nist-key-mgmt",
    title: "NIST 800-57 Key Management Audit",
    description: "Cryptographic key lifecycle audit aligned with NIST SP",
    icon: Key,
    path: "/demos/nist-key-management",
    category: "banking-compliance",
    track: "banking",
  },
];

const categoryInfo = {
  "core-automation": {
    title: "Core Automation",
    description: "Automate the foundation of your privacy program with",
    icon: Zap,
  },
  "risk-management": {
    title: "Risk Management",
    description: "Identify, assess, and mitigate privacy risks",
    icon: Shield,
  },
  "compliance-tools": {
    title: "Compliance Tools",
    description: "Stay compliant with assessment and documentation tools",
    icon: ClipboardList,
  },
  "enterprise-integration": {
    title: "Enterprise Integration",
    description: "Connect systems, automate workflows, and leverage controls",
    icon: LinkIcon,
  },
  "banking-compliance": {
    title: "OCC & Banking Compliance",
    description: "For traditional banks and regulated financial institutions entering",
    icon: Landmark,
  },
};

type TrackFilter = "all" | "traditional" | "blockchain" | "banking";

const CryptographicProofVisual = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [proofHash, setProofHash] = useState(
    "0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
      const chars = "0123456789abcdef";
      let hash = "0x";
      for (let i = 0; i < 64; i++) {
        hash += chars[Math.floor(Math.random() * 16)];
      }
      setProofHash(hash);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const steps = [
    { label: "Evidence Collected", icon: Database, status: "complete" },
    { label: "Hash Generated", icon: Hash, status: activeStep >= 1 ? "complete" : "pending" },
    { label: "Chain Anchored", icon: Blocks, status: activeStep >= 2 ? "complete" : "pending" },
    {
      label: "Proof Verified",
      icon: CheckCircle2,
      status: activeStep >= 3 ? "complete" : "pending",
    },
  ];

  return (
    <div className="relative max-w-4xl mx-auto mt-12">
      {" "}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 rounded-2xl blur-xl" />{" "}
      <div className="relative rounded-2xl border border-primary/20 bg-card/50 backdrop-blur-sm overflow-hidden">
        {" "}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />{" "}
        <div className="p-6 md:p-8">
          {" "}
          <div className="flex items-center gap-2 mb-6">
            {" "}
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />{" "}
            <span className="text-xs font-mono text-muted-foreground">
              LIVE CRYPTOGRAPHIC PROOF PIPELINE
            </span>{" "}
          </div>{" "}
          <div className="grid grid-cols-4 gap-2 md:gap-4 mb-8">
            {" "}
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeStep;
              const isComplete = step.status === "complete";
              return (
                <div
                  key={step.label}
                  className={`relative p-3 md:p-4 rounded-lg border transition-all duration-500 ${
                    isActive
                      ? "border-primary bg-primary/10 scale-105"
                      : isComplete
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : "border-border/50 bg-muted/30"
                  }`}
                >
                  {" "}
                  <div className="flex flex-col items-center text-center gap-2">
                    {" "}
                    <div
                      className={`p-2 rounded-lg ${
                        isActive ? "bg-primary/20" : isComplete ? "bg-emerald-500/20" : "bg-muted"
                      }`}
                    >
                      {" "}
                      <Icon
                        className={`h-4 w-4 md:h-5 md:w-5 ${
                          isActive
                            ? "text-primary"
                            : isComplete
                              ? "text-emerald-500"
                              : "text-muted-foreground"
                        }`}
                      />{" "}
                    </div>{" "}
                    <span
                      className={`text-[10px] md:text-xs font-medium leading-tight ${
                        isActive || isComplete ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {" "}
                      {step.label}
                    </span>{" "}
                  </div>{" "}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-px bg-gradient-to-r from-border to-transparent" />
                  )}
                </div>
              );
            })}
          </div>{" "}
          <div className="space-y-4">
            {" "}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              {" "}
              <span className="flex items-center gap-2">
                {" "}
                <Fingerprint className="h-3 w-3" /> SHA-256 Evidence Hash
              </span>{" "}
              <span className="flex items-center gap-2">
                {" "}
                <Lock className="h-3 w-3" /> Immutable
              </span>{" "}
            </div>{" "}
            <div className="font-mono text-[10px] md:text-xs bg-background/80 rounded-lg p-3 md:p-4 border border-border/50 overflow-hidden">
              {" "}
              <div className="flex items-center gap-3">
                {" "}
                <div className="shrink-0 p-1.5 rounded bg-primary/10">
                  {" "}
                  <Hash className="h-3 w-3 text-primary" />{" "}
                </div>{" "}
                <code
                  className="text-primary/90 break-all transition-all duration-300"
                  data-testid="proof-hash"
                >
                  {" "}
                  {proofHash}
                </code>{" "}
              </div>{" "}
            </div>{" "}
            <div className="grid grid-cols-3 gap-4 pt-2">
              {" "}
              <div className="text-center">
                {" "}
                <div className="text-lg md:text-2xl font-bold text-foreground">2,000+</div>{" "}
                <div className="text-[10px] md:text-xs text-muted-foreground">Controls</div>{" "}
              </div>{" "}
              <div className="text-center border-x border-border/50">
                {" "}
                <div className="text-lg md:text-2xl font-bold text-foreground">65+</div>{" "}
                <div className="text-[10px] md:text-xs text-muted-foreground">Frameworks</div>{" "}
              </div>{" "}
              <div className="text-center">
                {" "}
                <div className="text-lg md:text-2xl font-bold text-foreground">20</div>{" "}
                <div className="text-[10px] md:text-xs text-muted-foreground">Live Chains</div>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />{" "}
      </div>{" "}
    </div>
  );
};

export default function DemoHub() {
  const [previewDemo, setPreviewDemo] = useState<Demo | null>(null);
  const [trackFilter, setTrackFilter] = useState<TrackFilter>("all");

  const filterByTrack = (demo: Demo) => {
    if (trackFilter === "all") return true;
    if (trackFilter === "banking") return demo.track === "banking";
    return demo.track === trackFilter || demo.track === "both";
  };

  const filteredDemos = demos.filter(filterByTrack);
  const coreAutomationDemos = filteredDemos.filter((d) => d.category === "core-automation");
  const riskManagementDemos = filteredDemos.filter((d) => d.category === "risk-management");
  const complianceToolsDemos = filteredDemos.filter((d) => d.category === "compliance-tools");
  const enterpriseIntegrationDemos = filteredDemos.filter(
    (d) => d.category === "enterprise-integration",
  );
  const bankingComplianceDemos = filteredDemos.filter((d) => d.category === "banking-compliance");

  const content = (
    <main data-testid="demo-hub-page">
      {" "}
      <section className="py-16 md:py-20 px-4">
        {" "}
        <div className="max-w-5xl mx-auto text-center">
          {" "}
          <div className="flex items-center justify-center gap-2 mb-4">
            {" "}
            <Badge variant="secondary" className="gap-1" data-testid="badge-no-signup">
              {" "}
              <Lock className="h-3 w-3" /> No signup required
            </Badge>{" "}
            <Badge
              variant="outline"
              className="gap-1 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
            >
              {" "}
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live demos
            </Badge>{" "}
          </div>{" "}
          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight mb-6"
            data-testid="text-hero-title"
          >
            {" "}
            See Cryptographic Proof <span className="text-primary">In Action</span>{" "}
          </h1>{" "}
          <p
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-6"
            data-testid="text-hero-description"
          >
            Replace screenshots with immutable blockchain evidence
          </p>{" "}
          <div
            className="flex flex-wrap items-center justify-center gap-2 mb-6"
            data-testid="track-filter"
          >
            {" "}
            <Button
              variant={trackFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrackFilter("all")}
              data-testid="filter-all"
            >
              {" "}
              All Demos
            </Button>{" "}
            <Button
              variant={trackFilter === "traditional" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrackFilter("traditional")}
              data-testid="filter-traditional"
            >
              {" "}
              <Building2 className="mr-2 h-4 w-4" /> Traditional GRC
            </Button>{" "}
            <Button
              variant={trackFilter === "blockchain" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrackFilter("blockchain")}
              data-testid="filter-blockchain"
            >
              {" "}
              <Blocks className="mr-2 h-4 w-4" /> Blockchain & Web3
            </Button>{" "}
            <Button
              variant={trackFilter === "banking" ? "default" : "outline"}
              size="sm"
              onClick={() => setTrackFilter("banking")}
              data-testid="filter-banking"
            >
              {" "}
              <Landmark className="mr-2 h-4 w-4" /> OCC & Banking
            </Button>{" "}
          </div>{" "}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {" "}
            <Button variant="outline" asChild data-testid="button-back-to-landing">
              <Link href="/">
                {" "}
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
              </Link>
            </Button>{" "}
            <Button asChild data-testid="button-request-full-demo-hero">
              <Link href="/request-demo">
                {" "}
                <Calendar className="mr-2 h-4 w-4" /> Request Full Demo
              </Link>
            </Button>{" "}
          </div>{" "}
          <CryptographicProofVisual />{" "}
        </div>{" "}
      </section>{" "}
      <section
        className="py-8 md:py-12 px-4 border-t bg-muted/30"
        data-testid="section-core-automation"
      >
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="flex items-center gap-3 mb-6">
            {" "}
            <div className="p-2 rounded-lg bg-primary/10">
              {" "}
              <Zap className="w-5 h-5 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h2 className="text-2xl font-bold" data-testid="heading-core-automation">
                {categoryInfo["core-automation"].title}
              </h2>{" "}
              <p className="text-muted-foreground text-sm">
                {categoryInfo["core-automation"].description}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {" "}
            {coreAutomationDemos.map((demo) => {
              const Icon = demo.icon;
              return (
                <Card
                  key={demo.id}
                  className="hover-elevate flex flex-col"
                  data-testid={`card-demo-${demo.id}`}
                >
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                        {" "}
                        <Icon className="w-5 h-5 text-primary" />{" "}
                      </div>{" "}
                      <div className="min-w-0">
                        {" "}
                        <Badge variant="secondary" className="text-xs mb-2">
                          Core Automation
                        </Badge>{" "}
                        <CardTitle className="text-lg leading-tight">{demo.title}</CardTitle>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="flex flex-col flex-1">
                    {" "}
                    <CardDescription className="mb-4 flex-1">
                      {demo.description}
                    </CardDescription>{" "}
                    <div className="flex gap-2">
                      {" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setPreviewDemo(demo)}
                        data-testid={`button-preview-demo-${demo.id}`}
                      >
                        {" "}
                        <Eye className="mr-2 h-4 w-4" /> Quick Preview
                      </Button>{" "}
                      <Button asChild className="flex-1" data-testid={`button-try-demo-${demo.id}`}>
                        <Link href={demo.path}>
                          {" "}
                          <Play className="mr-2 h-4 w-4" /> Try it now
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <section className="py-8 md:py-12 px-4 border-t" data-testid="section-risk-management">
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="flex items-center gap-3 mb-6">
            {" "}
            <div className="p-2 rounded-lg bg-primary/10">
              {" "}
              <Shield className="w-5 h-5 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h2 className="text-2xl font-bold" data-testid="heading-risk-management">
                {categoryInfo["risk-management"].title}
              </h2>{" "}
              <p className="text-muted-foreground text-sm">
                {categoryInfo["risk-management"].description}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {" "}
            {riskManagementDemos.map((demo) => {
              const Icon = demo.icon;
              return (
                <Card
                  key={demo.id}
                  className="hover-elevate flex flex-col"
                  data-testid={`card-demo-${demo.id}`}
                >
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                        {" "}
                        <Icon className="w-5 h-5 text-primary" />{" "}
                      </div>{" "}
                      <div className="min-w-0">
                        {" "}
                        <Badge variant="secondary" className="text-xs mb-2">
                          Risk Management
                        </Badge>{" "}
                        <CardTitle className="text-lg leading-tight">{demo.title}</CardTitle>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="flex flex-col flex-1">
                    {" "}
                    <CardDescription className="mb-4 flex-1">
                      {demo.description}
                    </CardDescription>{" "}
                    <div className="flex gap-2">
                      {" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setPreviewDemo(demo)}
                        data-testid={`button-preview-demo-${demo.id}`}
                      >
                        {" "}
                        <Eye className="mr-2 h-4 w-4" /> Quick Preview
                      </Button>{" "}
                      <Button asChild className="flex-1" data-testid={`button-try-demo-${demo.id}`}>
                        <Link href={demo.path}>
                          {" "}
                          <Play className="mr-2 h-4 w-4" /> Try it now
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <section
        className="py-8 md:py-12 px-4 border-t bg-muted/30"
        data-testid="section-compliance-tools"
      >
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="flex items-center gap-3 mb-6">
            {" "}
            <div className="p-2 rounded-lg bg-primary/10">
              {" "}
              <ClipboardList className="w-5 h-5 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h2 className="text-2xl font-bold" data-testid="heading-compliance-tools">
                {categoryInfo["compliance-tools"].title}
              </h2>{" "}
              <p className="text-muted-foreground text-sm">
                {categoryInfo["compliance-tools"].description}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {" "}
            {complianceToolsDemos.map((demo) => {
              const Icon = demo.icon;
              return (
                <Card
                  key={demo.id}
                  className="hover-elevate flex flex-col"
                  data-testid={`card-demo-${demo.id}`}
                >
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                        {" "}
                        <Icon className="w-5 h-5 text-primary" />{" "}
                      </div>{" "}
                      <div className="min-w-0">
                        {" "}
                        <Badge variant="secondary" className="text-xs mb-2">
                          Compliance Tools
                        </Badge>{" "}
                        <CardTitle className="text-lg leading-tight">{demo.title}</CardTitle>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="flex flex-col flex-1">
                    {" "}
                    <CardDescription className="mb-4 flex-1">
                      {demo.description}
                    </CardDescription>{" "}
                    <div className="flex gap-2">
                      {" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setPreviewDemo(demo)}
                        data-testid={`button-preview-demo-${demo.id}`}
                      >
                        {" "}
                        <Eye className="mr-2 h-4 w-4" /> Quick Preview
                      </Button>{" "}
                      <Button asChild className="flex-1" data-testid={`button-try-demo-${demo.id}`}>
                        <Link href={demo.path}>
                          {" "}
                          <Play className="mr-2 h-4 w-4" /> Try it now
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      <section className="py-8 md:py-12 px-4 border-t" data-testid="section-enterprise-integration">
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="flex items-center gap-3 mb-6">
            {" "}
            <div className="p-2 rounded-lg bg-primary/10">
              {" "}
              <LinkIcon className="w-5 h-5 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h2 className="text-2xl font-bold" data-testid="heading-enterprise-integration">
                {categoryInfo["enterprise-integration"].title}
              </h2>{" "}
              <p className="text-muted-foreground text-sm">
                {categoryInfo["enterprise-integration"].description}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {" "}
            {enterpriseIntegrationDemos.map((demo) => {
              const Icon = demo.icon;
              return (
                <Card
                  key={demo.id}
                  className="hover-elevate flex flex-col"
                  data-testid={`card-demo-${demo.id}`}
                >
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                        {" "}
                        <Icon className="w-5 h-5 text-primary" />{" "}
                      </div>{" "}
                      <div className="min-w-0">
                        {" "}
                        <Badge variant="secondary" className="text-xs mb-2">
                          Enterprise Integration
                        </Badge>{" "}
                        <CardTitle className="text-lg leading-tight">{demo.title}</CardTitle>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent className="flex flex-col flex-1">
                    {" "}
                    <CardDescription className="mb-4 flex-1">
                      {demo.description}
                    </CardDescription>{" "}
                    <div className="flex gap-2">
                      {" "}
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setPreviewDemo(demo)}
                        data-testid={`button-preview-demo-${demo.id}`}
                      >
                        {" "}
                        <Eye className="mr-2 h-4 w-4" /> Quick Preview
                      </Button>{" "}
                      <Button asChild className="flex-1" data-testid={`button-try-demo-${demo.id}`}>
                        <Link href={demo.path}>
                          {" "}
                          <Play className="mr-2 h-4 w-4" /> Try it now
                        </Link>
                      </Button>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </div>{" "}
      </section>{" "}
      {bankingComplianceDemos.length > 0 && (
        <section
          className="py-8 md:py-12 px-4 border-t bg-muted/30"
          data-testid="section-banking-compliance"
        >
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="flex items-center gap-3 mb-2">
              {" "}
              <div className="p-2 rounded-lg bg-indigo-500/10 shrink-0">
                {" "}
                <Landmark className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />{" "}
              </div>{" "}
              <div>
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <h2 className="text-2xl font-bold" data-testid="heading-banking-compliance">
                    {categoryInfo["banking-compliance"].title}
                  </h2>{" "}
                  <Badge
                    variant="outline"
                    className="text-xs border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400"
                  >
                    New
                  </Badge>{" "}
                </div>{" "}
                <p className="text-muted-foreground text-sm">
                  {categoryInfo["banking-compliance"].description}
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {" "}
              {bankingComplianceDemos.map((demo) => {
                const Icon = demo.icon;
                return (
                  <Card
                    key={demo.id}
                    className="hover-elevate flex flex-col"
                    data-testid={`card-demo-${demo.id}`}
                  >
                    {" "}
                    <CardHeader className="pb-3">
                      {" "}
                      <div className="flex items-start gap-4">
                        {" "}
                        <div className="p-2 rounded-lg bg-indigo-500/10 shrink-0">
                          {" "}
                          <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />{" "}
                        </div>{" "}
                        <div className="min-w-0">
                          {" "}
                          <Badge variant="secondary" className="text-xs mb-2">
                            OCC & Banking
                          </Badge>{" "}
                          <CardTitle className="text-lg leading-tight">{demo.title}</CardTitle>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent className="flex flex-col flex-1">
                      {" "}
                      <CardDescription className="mb-4 flex-1">
                        {demo.description}
                      </CardDescription>{" "}
                      <div className="flex gap-2">
                        {" "}
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => setPreviewDemo(demo)}
                          data-testid={`button-preview-demo-${demo.id}`}
                        >
                          {" "}
                          <Eye className="mr-2 h-4 w-4" /> Quick Preview
                        </Button>{" "}
                        <Button
                          asChild
                          className="flex-1"
                          data-testid={`button-try-demo-${demo.id}`}
                        >
                          <Link href={demo.path}>
                            {" "}
                            <Play className="mr-2 h-4 w-4" /> Try it now
                          </Link>
                        </Button>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>{" "}
          </div>{" "}
        </section>
      )}
      <section className="py-8 md:py-12 px-4 border-t" data-testid="section-regional-demos">
        {" "}
        <div className="max-w-7xl mx-auto">
          {" "}
          <div className="flex items-center gap-3 mb-6">
            {" "}
            <div className="p-2 rounded-lg bg-primary/10">
              {" "}
              <Globe className="w-5 h-5 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h2 className="text-2xl font-bold" data-testid="heading-regional-demos">
                Regional Compliance Demos
              </h2>{" "}
              <p className="text-muted-foreground text-sm">
                Industry-specific compliance scenarios by geography
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <Card className="hover-elevate" data-testid="card-regional-demos-promo">
            {" "}
            <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              {" "}
              <div className="flex items-center gap-4">
                {" "}
                <div className="flex -space-x-2">
                  {" "}
                  <Badge
                    variant="outline"
                    className="bg-blue-500/10 text-blue-700 dark:text-blue-400 border-0"
                  >
                    EU
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-red-500/10 text-red-700 dark:text-red-400 border-0"
                  >
                    UK
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-0"
                  >
                    US
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-0"
                  >
                    SG
                  </Badge>{" "}
                  <Badge
                    variant="outline"
                    className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-0"
                  >
                    UAE
                  </Badge>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h3 className="font-semibold">11 Regional Scenarios</h3>{" "}
                  <p className="text-sm text-muted-foreground">
                    MiCA, DORA, GDPR, FCA, SOC 2, HIPAA & more
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <Button asChild data-testid="button-explore-regional">
                <Link href="/demos/regional">
                  {" "}
                  <Globe className="mr-2 h-4 w-4" /> Explore Regional Demos
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </section>{" "}
      <section className="py-16 md:py-20 px-4 border-t bg-muted/30">
        {" "}
        <div className="max-w-3xl mx-auto text-center">
          {" "}
          <h2 className="text-2xl md:text-3xl font-bold mb-4" data-testid="text-cta-heading">
            Ready to Get Started?
          </h2>{" "}
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Transform your privacy compliance with Halogate
          </p>{" "}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {" "}
            <Button size="lg" asChild data-testid="button-request-demo">
              <Link href="/request-demo">
                {" "}
                <Calendar className="mr-2 h-4 w-4" /> Get Started
              </Link>
            </Button>{" "}
            <Button
              size="lg"
              variant="outline"
              className="gap-2"
              data-testid="button-get-started"
              onClick={() => {
                sessionStorage.setItem("halogate_return_to", "/lifecycle/onboarding");
                window.location.href = "/login";
              }}
            >
              {" "}
              <Users className="w-4 h-4" /> Get Started
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </section>{" "}
    </main>
  );

  const breadcrumbs = [{ label: "Product" }, { label: "Live Demos" }];

  return (
    <>
      {" "}
      <PublicLayout breadcrumbs={breadcrumbs}> {content}</PublicLayout>{" "}
      {/* Interactive Demo Preview Modal */}
      {previewDemo && (
        <InteractiveDemoPreview
          demoId={previewDemo.id}
          title={previewDemo.title}
          description={previewDemo.description}
          isOpen={!!previewDemo}
          onClose={() => setPreviewDemo(null)}
        />
      )}
    </>
  );
}
