import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  Target,
  Shield,
  FolderOpen,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Siren,
  Building2,
  GraduationCap,
  FileSearch,
  Database,
  Landmark,
  Award,
  Radio,
  Key,
  Bot,
  Activity,
  Compass,
  Zap,
} from "lucide-react";

interface CoreFeature {
  id: string;
  title: string;
  description: string;
  url: string;
  icon: any;
  pillar: "audit" | "risk" | "privacy" | "blockchain" | "intelligence";
}

const PILLAR_META: Record<string, { label: string; color: string; dotColor: string }> = {
  audit: { label: "Audit & Evidence", color: "text-emerald-500", dotColor: "bg-emerald-500" },
  risk: { label: "Risk & Security", color: "text-amber-500", dotColor: "bg-amber-500" },
  privacy: { label: "Privacy Operations", color: "text-blue-500", dotColor: "bg-blue-500" },
  blockchain: { label: "Blockchain & Web3", color: "text-cyan-500", dotColor: "bg-cyan-500" },
  intelligence: {
    label: "Automation & Intel",
    color: "text-purple-500",
    dotColor: "bg-purple-500",
  },
};

const CORE_FEATURES: CoreFeature[] = [
  {
    id: "audit_hub",
    title: "Audit Hub",
    description: "Unified readiness, findings, pre-flight, and export",
    url: "/audit-readiness",
    icon: Target,
    pillar: "audit",
  },
  {
    id: "evidence_hub",
    title: "Evidence Hub",
    description: "Evidence repository with automated collection and attestation",
    url: "/evidence-library",
    icon: FolderOpen,
    pillar: "audit",
  },
  {
    id: "controls_risk",
    title: "Controls & Risk",
    description: "Controls library, risk register, and treatment plans",
    url: "/enterprise-controls",
    icon: ShieldCheck,
    pillar: "audit",
  },
  {
    id: "internal_audit",
    title: "Internal Audit",
    description: "Audit planning, execution, and findings management",
    url: "/internal-audit-program",
    icon: CheckCircle2,
    pillar: "audit",
  },

  {
    id: "incident_hub",
    title: "Incident Hub",
    description: "Unified incident response with GDPR, MiCA, and ISO workflows",
    url: "/incident-hub",
    icon: Siren,
    pillar: "risk",
  },
  {
    id: "vulnerability_mgmt",
    title: "Vulnerability Mgmt",
    description: "Vulnerability scanning and remediation tracking",
    url: "/vulnerability-management",
    icon: Shield,
    pillar: "risk",
  },
  {
    id: "third_party_risk",
    title: "Third-Party Risk",
    description: "Vendor inventory, custody, and continuous monitoring",
    url: "/vendor-management?tab=third-party",
    icon: Building2,
    pillar: "risk",
  },

  {
    id: "policies",
    title: "Policy Workspace",
    description: "Policy management with versioning and approval",
    url: "/policy-workspace",
    icon: FileText,
    pillar: "privacy",
  },
  {
    id: "dsars",
    title: "DSAR Management",
    description: "Data subject access request workflow",
    url: "/dsar",
    icon: FileSearch,
    pillar: "privacy",
  },
  {
    id: "data_landscape",
    title: "Data Landscape",
    description: "Data inventory, mapping, and discovery",
    url: "/data-inventory",
    icon: Database,
    pillar: "privacy",
  },
  {
    id: "training",
    title: "Training & Competence",
    description: "Compliance training and competence tracking",
    url: "/training",
    icon: GraduationCap,
    pillar: "privacy",
  },

  {
    id: "mica_dora",
    title: "MiCA & DORA",
    description: "EU crypto regulation compliance hub",
    url: "/mica-dora",
    icon: Landmark,
    pillar: "blockchain",
  },
  {
    id: "casp_licensing",
    title: "CASP Licensing",
    description: "Crypto asset service provider licensing",
    url: "/casp-licensing",
    icon: Award,
    pillar: "blockchain",
  },
  {
    id: "vasp_travel_rule",
    title: "VASP & Travel Rule",
    description: "Travel rule, cross-border, and chain integrations",
    url: "/travel-rule",
    icon: Radio,
    pillar: "blockchain",
  },
  {
    id: "crypto_shredding",
    title: "Crypto-Shredding",
    description: "GDPR-compliant cryptographic data erasure",
    url: "/crypto-shredding",
    icon: Key,
    pillar: "blockchain",
  },

  {
    id: "ai_copilot",
    title: "Halo",
    description: "AI compliance guide",
    url: "/ai-assistant",
    icon: Bot,
    pillar: "intelligence",
  },
  {
    id: "regulatory_intelligence",
    title: "Regulatory Intelligence",
    description: "Monitoring, predictions, and knowledge graph",
    url: "/regulatory-intelligence",
    icon: Activity,
    pillar: "intelligence",
  },
  {
    id: "automation_studio",
    title: "Automation Studio",
    description: "Workflow builder and automation center",
    url: "/automation-hub?tab=studio",
    icon: Zap,
    pillar: "intelligence",
  },
];

export function CoreCapabilities() {
  const [, setLocation] = useLocation();

  const pillars = Object.keys(PILLAR_META) as Array<keyof typeof PILLAR_META>;

  return (
    <Card
      data-testid="card-core-capabilities"
      className="glass-spatial elevate-3d-1 border-white/20"
    >
      <CardHeader className="pb-3 border-b border-white/10">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-base">Core GRC Capabilities</CardTitle>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {pillars.map((pillar) => (
              <div key={pillar} className="flex items-center gap-1.5">
                <div className={cn("h-2 w-2 rounded-full", PILLAR_META[pillar].dotColor)} />
                <span className="text-xs text-muted-foreground">{PILLAR_META[pillar].label}</span>
              </div>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
          {CORE_FEATURES.map((feature) => {
            const Icon = feature.icon;
            const pillarMeta = PILLAR_META[feature.pillar];

            return (
              <Button
                key={feature.id}
                variant="outline"
                className="h-auto p-3 flex items-start gap-3 text-left justify-start elastic-hover glass-border bg-white/5 hover:bg-white/10 transition-all"
                onClick={() => setLocation(feature.url)}
                data-testid={`button-core-${feature.id}`}
              >
                <div
                  className={cn(
                    "p-1.5 rounded-md border shrink-0 mt-0.5",
                    feature.pillar === "audit" && "bg-emerald-500/10 border-emerald-500/20",
                    feature.pillar === "risk" && "bg-amber-500/10 border-amber-500/20",
                    feature.pillar === "privacy" && "bg-blue-500/10 border-blue-500/20",
                    feature.pillar === "blockchain" && "bg-cyan-500/10 border-cyan-500/20",
                    feature.pillar === "intelligence" && "bg-purple-500/10 border-purple-500/20",
                  )}
                >
                  <Icon className={cn("h-4 w-4", pillarMeta.color)} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{feature.title}</div>
                  <div className="text-xs text-muted-foreground line-clamp-1">
                    {feature.description}
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
