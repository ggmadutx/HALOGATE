import { Link } from "wouter";
import { PLATFORM_STATS } from "@/lib/platform-constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  HelpCircle,
  Shield,
  Zap,
  DollarSign,
  Clock,
  Globe,
  Bot,
  Layers,
  Building2,
  TrendingUp,
  Users,
  AlertTriangle,
  Wallet,
} from "lucide-react";
import { SiBitcoin, SiEthereum } from "react-icons/si";
const halogateLogoUrl = "/images/halogate-logo.jpg";
// Note: halogateLogoUrl is used in comparison cards

type FeatureValue = "yes" | "partial" | "enterprise" | "no" | string;

interface ComparisonRow {
  feature: string;
  halogate: FeatureValue;
  onetrust: FeatureValue;
  vanta: FeatureValue;
  drata: FeatureValue;
  cyberarrow: FeatureValue;
}

interface ComparisonCategory {
  name: string;
  icon: typeof Shield;
  rows: ComparisonRow[];
}

const comparisonData: ComparisonCategory[] = [
  {
    name: "Core Compliance Features",
    icon: Shield,
    rows: [
      {
        feature: "DSAR Management",
        halogate: "yes",
        onetrust: "yes",
        vanta: "partial",
        drata: "partial",
        cyberarrow: "partial",
      },
      {
        feature: "Consent Management",
        halogate: "yes",
        onetrust: "yes",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "Data Mapping & Inventory",
        halogate: "yes",
        onetrust: "yes",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
      {
        feature: "Policy Management",
        halogate: "325+ templates",
        onetrust: "enterprise",
        vanta: "Limited",
        drata: "Limited",
        cyberarrow: "Templates included",
      },
      {
        feature: "Incident Response",
        halogate: "yes",
        onetrust: "yes",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
      {
        feature: "Vendor Risk Management",
        halogate: "yes",
        onetrust: "yes",
        vanta: "+$11K/yr",
        drata: "+$10K/yr",
        cyberarrow: "yes",
      },
    ],
  },
  {
    name: "Framework Coverage",
    icon: Layers,
    rows: [
      {
        feature: "Total Frameworks",
        halogate: "75+ frameworks",
        onetrust: "Multiple",
        vanta: "15+",
        drata: "15+",
        cyberarrow: "50+",
      },
      {
        feature: "Control Library",
        halogate: `${PLATFORM_STATS.controls} controls`,
        onetrust: "enterprise",
        vanta: "~1,000",
        drata: "~1,000",
        cyberarrow: "3,000+ risks",
      },
      {
        feature: "SOC 2",
        halogate: "yes",
        onetrust: "yes",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
      {
        feature: "ISO 27001",
        halogate: "yes",
        onetrust: "yes",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
      {
        feature: "GDPR",
        halogate: "yes",
        onetrust: "yes",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
      {
        feature: "HIPAA",
        halogate: "yes",
        onetrust: "yes",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
      {
        feature: "SOX Controls (28)",
        halogate: "yes",
        onetrust: "yes",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "EU AI Act",
        halogate: "yes",
        onetrust: "Contact for details",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "Middle East (SAMA, NCA, UAE IA)",
        halogate: "partial",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "yes",
      },
    ],
  },
  {
    name: "Blockchain/Web3 Compliance",
    icon: Globe,
    rows: [
      {
        feature: "MiCA Compliance",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "DORA Compliance",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "yes",
      },
      {
        feature: "Travel Rule (IVMS101)",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "VASP Licensing Support",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "Cryptographic Erasure",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "Wallet Address Management",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "On-chain Data Classification",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "Smart Contract Audit Prep",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "DAO Governance Compliance",
        halogate: "yes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
    ],
  },
  {
    name: "Automation & Integrations",
    icon: Zap,
    rows: [
      {
        feature: "Pre-built Integrations",
        halogate: "170+ connectors",
        onetrust: "200+",
        vanta: "100+",
        drata: "100+",
        cyberarrow: "80+",
      },
      {
        feature: "Blockchain Integrations",
        halogate: "20 connectors",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "Workflow Automation",
        halogate: "120+ workflows",
        onetrust: "enterprise",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "90% automated",
      },
      {
        feature: "Continuous Monitoring",
        halogate: "yes",
        onetrust: "yes",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
      {
        feature: "AI Compliance Assistant",
        halogate: "Multi-model AI",
        onetrust: "enterprise",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "Virtual CISO",
      },
      {
        feature: "Auto-Evidence Collection",
        halogate: "yes",
        onetrust: "yes",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
    ],
  },
  {
    name: "Pricing & Transparency",
    icon: DollarSign,
    rows: [
      {
        feature: "Published Pricing",
        halogate: "yes",
        onetrust: "no",
        vanta: "Partial",
        drata: "no",
        cyberarrow: "no",
      },
      {
        feature: "Essentials (Annual)",
        halogate: "$20,000",
        onetrust: "$11,500+",
        vanta: "$7,500+",
        drata: "$10,000+",
        cyberarrow: "Contact sales",
      },
      {
        feature: "Business (Annual)",
        halogate: "$108,000",
        onetrust: "$40,000+",
        vanta: "$19,000+",
        drata: "$20,000+",
        cyberarrow: "Contact sales",
      },
      {
        feature: "Enterprise (Annual)",
        halogate: "$216,000+",
        onetrust: "$150,000+",
        vanta: "$80,000+",
        drata: "$80,000+",
        cyberarrow: "$50K-150K+",
      },
      {
        feature: "Blockchain Protocol (Annual)",
        halogate: "$75,000",
        onetrust: "N/A",
        vanta: "N/A",
        drata: "N/A",
        cyberarrow: "N/A",
      },
      {
        feature: "Framework Add-on Fees",
        halogate: "no",
        onetrust: "Per module",
        vanta: "$5K each",
        drata: "$5K each",
        cyberarrow: "Included",
      },
      {
        feature: "Price Increase Caps",
        halogate: "yes",
        onetrust: "10-80%",
        vanta: "10-40%",
        drata: "10-40%",
        cyberarrow: "Unknown",
      },
    ],
  },
  {
    name: "Implementation",
    icon: Clock,
    rows: [
      {
        feature: "Time to Value",
        halogate: "Days to weeks",
        onetrust: "Weeks to months",
        vanta: "1-2 weeks",
        drata: "1-2 weeks",
        cyberarrow: "30 minutes",
      },
      {
        feature: "Self-Service Onboarding",
        halogate: "yes",
        onetrust: "enterprise",
        vanta: "yes",
        drata: "yes",
        cyberarrow: "yes",
      },
      {
        feature: "Express Mode Setup",
        halogate: "5 minutes",
        onetrust: "no",
        vanta: "no",
        drata: "no",
        cyberarrow: "yes",
      },
    ],
  },
];

interface BlockchainToolRow {
  tool: string;
  focus: string;
  annualCost: string;
  miCa: boolean;
  dora: boolean;
  travelRule: boolean;
  grc: boolean;
}

const blockchainToolsComparison: BlockchainToolRow[] = [
  {
    tool: "TRM Labs",
    focus: "Transaction Monitoring",
    annualCost: "$50K-200K+",
    miCa: false,
    dora: false,
    travelRule: true,
    grc: false,
  },
  {
    tool: "Chainalysis",
    focus: "Blockchain Analytics",
    annualCost: "$100K+",
    miCa: false,
    dora: false,
    travelRule: true,
    grc: false,
  },
  {
    tool: "Scorechain",
    focus: "AML/Compliance",
    annualCost: "Custom",
    miCa: false,
    dora: false,
    travelRule: true,
    grc: false,
  },
  {
    tool: "Elliptic",
    focus: "Risk Detection",
    annualCost: "$50K+",
    miCa: false,
    dora: false,
    travelRule: true,
    grc: false,
  },
  {
    tool: "MiCA Consulting",
    focus: "Licensing",
    annualCost: "€150K-500K (project)",
    miCa: true,
    dora: false,
    travelRule: false,
    grc: false,
  },
  {
    tool: "Halogate",
    focus: "Full Compliance Platform",
    annualCost: "$75K-300K+",
    miCa: true,
    dora: true,
    travelRule: true,
    grc: true,
  },
];

function renderValue(value: FeatureValue) {
  if (value === "yes") {
    return <Check className="w-5 h-5 text-green-500" />;
  }
  if (value === "no") {
    return <X className="w-5 h-5 text-muted-foreground" />;
  }
  if (value === "partial") {
    return <span className="text-xs text-muted-foreground">Partial</span>;
  }
  if (value === "enterprise" || value === "Contact for details") {
    return (
      <span className="text-xs text-muted-foreground flex items-center gap-1">
        {" "}
        <HelpCircle className="w-3 h-3" /> {value === "enterprise" ? "Enterprise" : "Contact"}
      </span>
    );
  }
  if (value === "N/A") {
    return <span className="text-xs text-muted-foreground">N/A</span>;
  }
  return <span className="text-xs font-medium">{value}</span>;
}

const whyChooseHalogate = [
  {
    icon: Globe,
    title: "Purpose-Built for Blockchain Compliance",
    description: "MiCA, DORA, Travel Rule, cryptographic erasure, VASP licensing",
  },
  {
    icon: DollarSign,
    title: "One Platform vs. Multiple Tools",
    description: "Replace piecing together GRC + blockchain analytics +",
  },
  {
    icon: Layers,
    title: `${PLATFORM_STATS.controls} Controls Across ${PLATFORM_STATS.frameworks} Frameworks`,
    description: "control library",
  },
  {
    icon: Zap,
    title: "Transparent, Published Pricing",
    description: "Know exactly what you'll pay",
  },
];

const competitorStrengths = [
  {
    vendor: "OneTrust",
    strengths: [
      "Largest customer base",
      "200+ integrations",
      "Extensive professional services",
      "Established enterprise relationships",
    ],
    weakness: "No blockchain/Web3 support, opaque pricing with high renewal increases",
  },
  {
    vendor: "Vanta",
    strengths: ["Fast SOC 2 implementation", "Modern UI", "Strong automation", "Lower entry price"],
    weakness: "No MiCA/DORA, limited privacy features, add-on fees add up quickly",
  },
  {
    vendor: "Drata",
    strengths: [
      "Cloud-native architecture",
      "Good for startups",
      "Continuous monitoring",
      "Developer-friendly",
    ],
    weakness:
      "No blockchain compliance, limited to security frameworks, similar add-on model to Vanta",
  },
];

const piecemealCostBreakdown = [
  { category: "Transaction Monitoring (TRM/Chainalysis)", low: 50000, high: 200000 },
  { category: "Blockchain Analytics", low: 50000, high: 100000 },
  { category: "Traditional GRC Platform", low: 40000, high: 150000 },
  { category: "MiCA/DORA Consulting", low: 100000, high: 400000 },
  { category: "Travel Rule Solution", low: 25000, high: 75000 },
  { category: "Integration & Maintenance", low: 50000, high: 100000 },
];

export default function CompetitiveComparison() {
  const { isAuthenticated } = useAuth();

  const totalPiecemealLow = piecemealCostBreakdown.reduce((acc, item) => acc + item.low, 0);
  const totalPiecemealHigh = piecemealCostBreakdown.reduce((acc, item) => acc + item.high, 0);

  const breadcrumbs = [{ label: "Resources" }, { label: "Compare" }];

  const content = (
    <div className="bg-background" data-testid="comparison-page">
      {" "}
      <main>
        {" "}
        <section className="py-16 md:py-24 px-4">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <div className="flex items-center gap-4 mb-8">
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
            </div>{" "}
            <div className="text-center">
              {" "}
              <Badge variant="outline" className="mb-4" data-testid="badge-comparison">
                {" "}
                Honest Comparison
              </Badge>{" "}
              <h1
                className="text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6"
                data-testid="text-page-title"
              >
                {" "}
                Halogate vs. The Alternatives
              </h1>{" "}
              <p
                className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-8"
                data-testid="text-page-subtitle"
              >
                A transparent comparison against traditional GRC
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        {/* Cost Comparison - MOVED TO TOP for immediate impact */}
        <section className="py-8 px-4 border-y" data-testid="section-cost-hero">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Card className="border-primary/50 overflow-hidden">
              {" "}
              <CardHeader className="bg-muted/50 pb-4">
                {" "}
                <CardTitle className="flex items-center gap-2 text-xl">
                  {" "}
                  <AlertTriangle className="w-5 h-5 text-amber-500" /> The True Cost of Piecemeal
                  Solutions
                </CardTitle>{" "}
                <CardDescription>What you'd actually pay to cover blockchain</CardDescription>{" "}
              </CardHeader>{" "}
              <CardContent className="pt-6">
                {" "}
                <div className="space-y-2 mb-6">
                  {" "}
                  {piecemealCostBreakdown.map((item) => (
                    <div
                      key={item.category}
                      className="flex justify-between items-center py-2 border-b border-muted"
                    >
                      {" "}
                      <span className="text-sm">{item.category}</span>{" "}
                      <span className="text-sm font-medium">
                        ${item.low.toLocaleString()} - ${item.high.toLocaleString()}
                      </span>{" "}
                    </div>
                  ))}
                  <div className="flex justify-between items-center py-3 bg-destructive/10 rounded px-3 mt-4">
                    {" "}
                    <span className="font-semibold">Total Piecemeal Cost</span>{" "}
                    <span className="font-bold text-destructive">
                      ${totalPiecemealLow.toLocaleString()} - ${totalPiecemealHigh.toLocaleString()}
                      /yr
                    </span>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex justify-between items-center py-3 bg-primary/10 rounded px-3">
                  {" "}
                  <span className="font-semibold">Halogate Web3 Plans</span>{" "}
                  <span className="font-bold text-primary">$48,000 - $192,000/yr</span>{" "}
                </div>{" "}
                <p className="text-sm text-muted-foreground mt-4 text-center">One platform</p>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-8 px-4 border-b bg-muted/30">
          {" "}
          <div className="max-w-7xl mx-auto">
            {" "}
            <div className="grid md:grid-cols-6 gap-4 mb-8">
              {" "}
              <Card className="text-center border-primary" data-testid="card-halogate-summary">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <img
                    src={halogateLogoUrl}
                    alt="Halogate logo"
                    className="h-10 w-10 rounded-lg object-cover mx-auto mb-2"
                  />{" "}
                  <h3 className="font-semibold mb-1">Halogate</h3>{" "}
                  <Badge className="text-xs">Blockchain + GRC</Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="text-center" data-testid="card-onetrust-summary">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center mx-auto mb-2">
                    {" "}
                    <Building2 className="w-5 h-5 text-muted-foreground" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">OneTrust</h3>{" "}
                  <Badge variant="secondary" className="text-xs">
                    Enterprise Privacy
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="text-center" data-testid="card-vanta-summary">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center mx-auto mb-2">
                    {" "}
                    <Shield className="w-5 h-5 text-muted-foreground" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">Vanta</h3>{" "}
                  <Badge variant="secondary" className="text-xs">
                    SOC 2 Automation
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="text-center" data-testid="card-drata-summary">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center mx-auto mb-2">
                    {" "}
                    <Shield className="w-5 h-5 text-muted-foreground" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">Drata</h3>{" "}
                  <Badge variant="secondary" className="text-xs">
                    Security Compliance
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="text-center" data-testid="card-cyberarrow-summary">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center mx-auto mb-2">
                    {" "}
                    <TrendingUp className="w-5 h-5 text-muted-foreground" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">CyberArrow</h3>{" "}
                  <Badge variant="secondary" className="text-xs">
                    Middle East GRC
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="text-center" data-testid="card-point-solutions-summary">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center mx-auto mb-2">
                    {" "}
                    <SiBitcoin className="w-5 h-5 text-orange-500" />{" "}
                  </div>{" "}
                  <h3 className="font-semibold mb-1">Point Solutions</h3>{" "}
                  <Badge variant="secondary" className="text-xs">
                    TRM, Chainalysis
                  </Badge>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4" data-testid="section-comparison-table">
          {" "}
          <div className="max-w-7xl mx-auto space-y-8">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <h2 className="text-2xl font-bold mb-2">Traditional GRC Platform Comparison</h2>{" "}
              <p className="text-muted-foreground">
                Feature-by-feature comparison with leading compliance platforms
              </p>{" "}
            </div>{" "}
            {comparisonData.map((category) => {
              const Icon = category.icon;
              return (
                <Card
                  key={category.name}
                  data-testid={`card-category-${category.name.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {" "}
                  <CardHeader className="pb-4">
                    {" "}
                    <CardTitle className="flex items-center gap-2 text-lg">
                      {" "}
                      <Icon className="w-5 h-5 text-primary" /> {category.name}
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="overflow-x-auto">
                      {" "}
                      <table className="w-full">
                        {" "}
                        <thead>
                          {" "}
                          <tr className="border-b">
                            {" "}
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-1/6">
                              Feature
                            </th>{" "}
                            <th className="text-center py-3 px-4 font-medium w-1/6">
                              {" "}
                              <span className="text-primary">Halogate</span>{" "}
                            </th>{" "}
                            <th className="text-center py-3 px-4 font-medium text-muted-foreground w-1/6">
                              OneTrust
                            </th>{" "}
                            <th className="text-center py-3 px-4 font-medium text-muted-foreground w-1/6">
                              Vanta
                            </th>{" "}
                            <th className="text-center py-3 px-4 font-medium text-muted-foreground w-1/6">
                              Drata
                            </th>{" "}
                            <th className="text-center py-3 px-4 font-medium text-muted-foreground w-1/6">
                              CyberArrow
                            </th>{" "}
                          </tr>{" "}
                        </thead>{" "}
                        <tbody>
                          {" "}
                          {category.rows.map((row, index) => (
                            <tr
                              key={row.feature}
                              className={
                                index < category.rows.length - 1 ? "border-b border-muted" : ""
                              }
                              data-testid={`row-${row.feature.toLowerCase().replace(/\s+/g, "-")}`}
                            >
                              {" "}
                              <td className="py-3 px-4 text-sm">{row.feature}</td>{" "}
                              <td className="py-3 px-4 text-center bg-primary/5">
                                {" "}
                                <div className="flex justify-center">
                                  {renderValue(row.halogate)}
                                </div>{" "}
                              </td>{" "}
                              <td className="py-3 px-4 text-center">
                                {" "}
                                <div className="flex justify-center">
                                  {renderValue(row.onetrust)}
                                </div>{" "}
                              </td>{" "}
                              <td className="py-3 px-4 text-center">
                                {" "}
                                <div className="flex justify-center">
                                  {renderValue(row.vanta)}
                                </div>{" "}
                              </td>{" "}
                              <td className="py-3 px-4 text-center">
                                {" "}
                                <div className="flex justify-center">
                                  {renderValue(row.drata)}
                                </div>{" "}
                              </td>{" "}
                              <td className="py-3 px-4 text-center">
                                {" "}
                                <div className="flex justify-center">
                                  {renderValue(row.cyberarrow)}
                                </div>{" "}
                              </td>{" "}
                            </tr>
                          ))}
                        </tbody>{" "}
                      </table>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
        </section>{" "}
        <section
          className="py-16 px-4 border-t bg-muted/30"
          data-testid="section-blockchain-comparison"
        >
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <div className="text-center mb-8">
              {" "}
              <div className="flex items-center justify-center gap-2 mb-2">
                {" "}
                <SiEthereum className="h-5 w-5 text-primary" />{" "}
                <h2 className="text-2xl font-bold">Blockchain Compliance Tools Comparison</h2>{" "}
              </div>{" "}
              <p className="text-muted-foreground">
                Halogate vs. point solutions you'd need to
              </p>{" "}
            </div>{" "}
            <Card className="mb-8">
              {" "}
              <CardContent className="p-0 overflow-x-auto">
                {" "}
                <table className="w-full">
                  {" "}
                  <thead>
                    {" "}
                    <tr className="border-b bg-muted/50">
                      {" "}
                      <th className="text-left py-3 px-4 font-medium">Tool</th>{" "}
                      <th className="text-left py-3 px-4 font-medium">Focus Area</th>{" "}
                      <th className="text-center py-3 px-4 font-medium">Annual Cost</th>{" "}
                      <th className="text-center py-3 px-4 font-medium">MiCA</th>{" "}
                      <th className="text-center py-3 px-4 font-medium">DORA</th>{" "}
                      <th className="text-center py-3 px-4 font-medium">Travel Rule</th>{" "}
                      <th className="text-center py-3 px-4 font-medium">Full GRC</th>{" "}
                    </tr>{" "}
                  </thead>{" "}
                  <tbody>
                    {" "}
                    {blockchainToolsComparison.map((tool, index) => (
                      <tr
                        key={tool.tool}
                        className={`${index < blockchainToolsComparison.length - 1 ? "border-b" : ""} ${tool.tool === "Halogate" ? "bg-primary/5" : ""}`}
                      >
                        {" "}
                        <td className="py-3 px-4 font-medium">{tool.tool}</td>{" "}
                        <td className="py-3 px-4 text-sm text-muted-foreground">{tool.focus}</td>{" "}
                        <td className="py-3 px-4 text-center text-sm">{tool.annualCost}</td>{" "}
                        <td className="py-3 px-4 text-center">
                          {" "}
                          {tool.miCa ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-muted-foreground mx-auto" />
                          )}
                        </td>{" "}
                        <td className="py-3 px-4 text-center">
                          {" "}
                          {tool.dora ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-muted-foreground mx-auto" />
                          )}
                        </td>{" "}
                        <td className="py-3 px-4 text-center">
                          {" "}
                          {tool.travelRule ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-muted-foreground mx-auto" />
                          )}
                        </td>{" "}
                        <td className="py-3 px-4 text-center">
                          {" "}
                          {tool.grc ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-muted-foreground mx-auto" />
                          )}
                        </td>{" "}
                      </tr>
                    ))}
                  </tbody>{" "}
                </table>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 border-t" data-testid="section-competitor-strengths">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-4">Where Competitors Excel</h2>{" "}
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We believe in honest comparisons
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-3 gap-6">
              {" "}
              {competitorStrengths.map((competitor) => (
                <Card
                  key={competitor.vendor}
                  data-testid={`card-strengths-${competitor.vendor.toLowerCase()}`}
                >
                  {" "}
                  <CardHeader className="pb-3">
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <Users className="w-5 h-5 text-muted-foreground" /> {competitor.vendor}
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="mb-4">
                      {" "}
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        STRENGTHS
                      </p>{" "}
                      <ul className="space-y-1">
                        {" "}
                        {competitor.strengths.map((strength, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                            {" "}
                            <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> {strength}
                          </li>
                        ))}
                      </ul>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <p className="text-xs font-medium text-muted-foreground mb-2">
                        LIMITATIONS
                      </p>{" "}
                      <p className="text-sm text-muted-foreground">{competitor.weakness}</p>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 border-t bg-muted/30" data-testid="section-why-halogate">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <div className="text-center mb-12">
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                Why Organizations Choose Halogate
              </h2>{" "}
              <p className="text-muted-foreground max-w-2xl mx-auto">
                The only compliance platform purpose-built
              </p>{" "}
            </div>{" "}
            <div className="grid md:grid-cols-2 gap-6">
              {" "}
              {whyChooseHalogate.map((reason) => {
                const Icon = reason.icon;
                return (
                  <Card
                    key={reason.title}
                    className="hover-elevate"
                    data-testid={`card-reason-${reason.title.split(" ")[0].toLowerCase()}`}
                  >
                    {" "}
                    <CardContent className="p-6">
                      {" "}
                      <div className="flex items-start gap-4">
                        {" "}
                        <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                          {" "}
                          <Icon className="w-5 h-5 text-primary" />{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <h3 className="font-semibold mb-2">{reason.title}</h3>{" "}
                          <p className="text-sm text-muted-foreground">{reason.description}</p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                );
              })}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 border-t" data-testid="section-summary">
          {" "}
          <div className="max-w-4xl mx-auto">
            {" "}
            <Card className="border-primary/50">
              {" "}
              <CardContent className="p-8">
                {" "}
                <div className="grid md:grid-cols-3 gap-6 text-center mb-8">
                  {" "}
                  <div>
                    {" "}
                    <div className="text-3xl font-bold text-primary mb-1">21</div>{" "}
                    <div className="text-sm text-muted-foreground">Compliance Frameworks</div>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <div className="text-3xl font-bold text-primary mb-1">2K+</div>{" "}
                    <div className="text-sm text-muted-foreground">Pre-built Controls</div>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <div className="text-3xl font-bold text-primary mb-1">153</div>{" "}
                    <div className="text-sm text-muted-foreground">Integrations</div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="text-center">
                  {" "}
                  <h3 className="font-semibold text-lg mb-2">Best Fit</h3>{" "}
                  <p className="text-muted-foreground mb-4">
                    {" "}
                    <strong>Choose Halogate if:</strong> You're a crypto exchange, DeFi protocol,
                    custodian, stablecoin issuer, or any Web3 business needing MiCA, DORA, Travel
                  </p>{" "}
                  <p className="text-sm text-muted-foreground">
                    {" "}
                    <strong>Consider alternatives if:</strong> You only need basic SOC 2 automation
                    with no blockchain requirements, or if procurement mandates vendors with 10+
                    year track records.
                  </p>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-16 px-4 border-t bg-muted/30" data-testid="section-cta">
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Ready to See Halogate in Action?
            </h2>{" "}
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Book a call to discuss your compliance
            </p>{" "}
            <div className="flex flex-wrap items-center justify-center gap-4">
              {" "}
              <Button size="lg" className="gap-2" data-testid="button-cta-start" asChild>
                <Link href="/request-demo">
                  {" "}
                  Get Started
                  <ArrowRight className="w-4 h-4" />{" "}
                </Link>
              </Button>{" "}
              <Button size="lg" variant="outline" asChild data-testid="button-view-demos">
                <Link href="/demos"> Try Interactive Demos</Link>
              </Button>{" "}
              <Button size="lg" variant="outline" asChild data-testid="button-view-pricing">
                <a href="/pricing">View Pricing</a>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
      </main>{" "}
      <div className="max-w-7xl mx-auto px-4 py-4 border-t">
        {" "}
        <p className="text-xs text-muted-foreground text-center">
          Competitor pricing based on publicly available
        </p>{" "}
      </div>{" "}
    </div>
  );

  if (isAuthenticated) {
    return content;
  }

  return <PublicLayout breadcrumbs={breadcrumbs}>{content}</PublicLayout>;
}
