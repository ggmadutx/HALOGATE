import { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { useToast } from "@/hooks/use-toast";
import {
  Globe,
  ArrowLeft,
  Building2,
  Shield,
  Clock,
  TrendingDown,
  FileCheck,
  CheckCircle,
  AlertTriangle,
  Coins,
  Server,
  Users,
  Scale,
  Landmark,
  Heart,
  Database,
  Lock,
  ArrowRight,
  Play,
  Briefcase,
  Target,
  Zap,
} from "lucide-react";

interface RegionalScenario {
  id: string;
  region: "eu" | "uk" | "us" | "singapore" | "uae";
  title: string;
  subtitle: string;
  industry: string;
  companyType: string;
  icon: React.ComponentType<{ className?: string }>;
  challenges: string[];
  solutions: string[];
  outcomes: {
    riskReduction: string;
    auditPrepTime: string;
    complianceScore: string;
    keyMetric: string;
  };
  regulations: string[];
  demoPath?: string;
}

const regionalScenarios: RegionalScenario[] = [
  {
    id: "eu-mica-exchange",
    region: "eu",
    title: "MiCA Compliance for Crypto Exchange",
    subtitle: "Crypto Asset Service Provider (CASP) Authorization",
    industry: "Cryptocurrency Exchange",
    companyType: "Licensed Trading Platform",
    icon: Coins,
    challenges: [
      "CASP authorization requirements under MiCA",
      "Asset reference token (ART) classification",
      "Capital adequacy and prudential requirements",
      "Customer asset segregation mandates",
      "Whitepaper approval and ongoing disclosure",
    ],
    solutions: [
      "Automated entity classification and eligibility assessment",
      "Gap analysis against 14 MiCA authorization categories",
      "Document generation for whitepaper and governance",
      "Real-time capital adequacy monitoring",
      "Regulator-ready submission package builder",
    ],
    outcomes: {
      riskReduction: "73%",
      auditPrepTime: "8 weeks to 2 weeks",
      complianceScore: "94%",
      keyMetric: "Authorization in 90 days",
    },
    regulations: ["MiCA", "GDPR", "AML5D"],
    demoPath: "/demos/mica-readiness",
  },
  {
    id: "eu-dora-defi",
    region: "eu",
    title: "DORA Resilience for DeFi Protocol",
    subtitle: "Digital Operational Resilience Act Compliance",
    industry: "Decentralized Finance",
    companyType: "DeFi Protocol Operator",
    icon: Server,
    challenges: [
      "ICT risk management framework implementation",
      "Third-party provider oversight requirements",
      "Incident reporting within 72-hour window",
      "Threat-led penetration testing (TLPT) mandates",
      "Business continuity RTO/RPO validation",
    ],
    solutions: [
      "ICT risk assessment with maturity scoring",
      "Third-party dependency mapping ",
      "Automated incident classification and reporting",
      "TLPT result documentation and remediation tracking",
      "BC/DR drill simulation with evidence capture",
    ],
    outcomes: {
      riskReduction: "68%",
      auditPrepTime: "6 weeks to 10 days",
      complianceScore: "91%",
      keyMetric: "Zero critical findings",
    },
    regulations: ["DORA", "MiCA", "NIS2"],
    demoPath: "/demos/dora-resilience",
  },
  {
    id: "eu-gdpr-custodian",
    region: "eu",
    title: "GDPR for Digital Asset Custodian",
    subtitle: "Privacy-First Customer Data Management",
    industry: "Institutional Custody",
    companyType: "Qualified Custodian",
    icon: Lock,
    challenges: [
      "Cross-border data transfers post-Schrems II",
      "DSAR fulfillment within 30-day deadline",
      "Consent management for marketing and analytics",
      "Data minimization in KYC/AML processes",
      "Processor agreements with 40+ vendors",
    ],
    solutions: [
      "Automated data mapping and inventory",
      "DSAR workflow with identity verification",
      "Consent preference center with audit trail",
      "Privacy-by-design assessment for new features",
      "DPA generation and vendor risk scoring",
    ],
    outcomes: {
      riskReduction: "81%",
      auditPrepTime: "4 weeks to 5 days",
      complianceScore: "96%",
      keyMetric: "100% DSAR on-time",
    },
    regulations: ["GDPR", "ePrivacy", "BCR"],
  },
  {
    id: "uk-fca-crypto",
    region: "uk",
    title: "FCA Compliance for UK Crypto Firm",
    subtitle: "Financial Conduct Authority Registration",
    industry: "Crypto Asset Business",
    companyType: "FCA-Registered Cryptoasset Firm",
    icon: Landmark,
    challenges: [
      "FCA cryptoasset business registration",
      "Financial promotions regime compliance",
      "MLR 2017 anti-money laundering obligations",
      "Senior managers regime (SM&CR) requirements",
      "Prudential requirements under FCA rules",
    ],
    solutions: [
      "Registration gap analysis and documentation",
      "Financial promotions approval workflow",
      "AML policy generation with FCA alignment",
      "SM&CR responsibility mapping",
      "Prudential monitoring and reporting dashboard",
    ],
    outcomes: {
      riskReduction: "77%",
      auditPrepTime: "10 weeks to 3 weeks",
      complianceScore: "93%",
      keyMetric: "FCA registration achieved",
    },
    regulations: ["FCA COBS", "MLR 2017", "SM&CR"],
  },
  {
    id: "uk-gdpr-post-brexit",
    region: "uk",
    title: "UK GDPR Post-Brexit Considerations",
    subtitle: "Data Protection in a Divergent Landscape",
    industry: "Fintech / Payment Services",
    companyType: "E-Money Institution",
    icon: Database,
    challenges: [
      "UK-EU data transfer adequacy reliance",
      "ICO enforcement and notification requirements",
      "Divergence from EU GDPR interpretations",
      "UK-specific addendum to IDTA requirements",
      "Dual compliance for EU-UK operations",
    ],
    solutions: [
      "Transfer impact assessment automation",
      "ICO breach notification workflow",
      "Dual-jurisdiction policy management",
      "IDTA and SCC clause library",
      "Compliance gap tracker for regulatory divergence",
    ],
    outcomes: {
      riskReduction: "71%",
      auditPrepTime: "5 weeks to 8 days",
      complianceScore: "92%",
      keyMetric: "Seamless UK-EU transfers",
    },
    regulations: ["UK GDPR", "DPA 2018", "IDTA"],
  },
  {
    id: "us-soc2-fintech",
    region: "us",
    title: "SOC 2 + CCPA for Fintech",
    subtitle: "Security and Privacy Trust Framework",
    industry: "Financial Technology",
    companyType: "Series B Fintech Platform",
    icon: Shield,
    challenges: [
      "SOC 2 Type II readiness across 5 trust principles",
      "CCPA consumer rights request handling",
      "Vendor security assessments at scale",
      "Evidence collection for 200+ controls",
      "Continuous monitoring post-attestation",
    ],
    solutions: [
      "SOC 2 control mapping to CCPA requirements",
      "Automated evidence collection from cloud providers",
      "Consumer rights portal with identity verification",
      "Real-time control monitoring dashboard",
      "Auditor workspace with pre-populated documentation",
    ],
    outcomes: {
      riskReduction: "79%",
      auditPrepTime: "12 weeks to 4 weeks",
      complianceScore: "95%",
      keyMetric: "Clean SOC 2 report",
    },
    regulations: ["SOC 2", "CCPA", "CPRA"],
  },
  {
    id: "us-hipaa-health-crypto",
    region: "us",
    title: "HIPAA for Health-Crypto Crossover",
    subtitle: "Healthcare Data in Blockchain Applications",
    industry: "Healthcare + Blockchain",
    companyType: "Health Data Platform",
    icon: Heart,
    challenges: [
      "PHI protection on distributed ledgers",
      "Business associate agreement management",
      "Breach notification within 60 days",
      "Minimum necessary data access controls",
      "Audit trail requirements for ePHI",
    ],
    solutions: [
      "On-chain/off-chain PHI classification",
      "BAA template library and tracking",
      "Breach risk assessment and notification workflow",
      "Role-based access with minimum necessary enforcement",
      "Immutable audit log with cryptographic verification",
    ],
    outcomes: {
      riskReduction: "84%",
      auditPrepTime: "8 weeks to 2 weeks",
      complianceScore: "97%",
      keyMetric: "Zero PHI breaches",
    },
    regulations: ["HIPAA", "HITECH", "State Health Laws"],
  },
  {
    id: "singapore-mas-psa",
    region: "singapore",
    title: "MAS PSA Compliance",
    subtitle: "Payment Services Act Licensing",
    industry: "Digital Payment Tokens",
    companyType: "Major Payment Institution",
    icon: Briefcase,
    challenges: [
      "Major Payment Institution (MPI) licensing",
      "Technology risk management requirements (TRM)",
      "AML/CFT obligations under PSA/PSOA",
      "Customer due diligence for DPT services",
      "Capital and safeguarding requirements",
    ],
    solutions: [
      "License application package generator",
      "TRM guidelines compliance assessment",
      "AML program with Singapore-specific typologies",
      "Enhanced CDD workflow for high-risk customers",
      "Capital adequacy calculator ",
    ],
    outcomes: {
      riskReduction: "75%",
      auditPrepTime: "14 weeks to 5 weeks",
      complianceScore: "94%",
      keyMetric: "MAS license granted",
    },
    regulations: ["PSA", "PSOA", "MAS TRM"],
  },
  {
    id: "singapore-pdpa-apac",
    region: "singapore",
    title: "PDPA for APAC Expansion",
    subtitle: "Cross-Border Data Protection Strategy",
    industry: "Pan-Asian Operations",
    companyType: "Regional Crypto Hub",
    icon: Globe,
    challenges: [
      "PDPA consent and notification requirements",
      "Cross-border transfer to APAC jurisdictions",
      "Data breach notification within 3 days",
      "DNC registry integration for marketing",
      "Harmonization with CBPR framework",
    ],
    solutions: [
      "Consent collection with purpose limitation",
      "Transfer mechanism assessment for 12 APAC countries",
      "Automated breach detection and PDPC notification",
      "DNC registry check integration",
      "CBPR certification preparation toolkit",
    ],
    outcomes: {
      riskReduction: "69%",
      auditPrepTime: "6 weeks to 12 days",
      complianceScore: "91%",
      keyMetric: "5 APAC markets launched",
    },
    regulations: ["PDPA", "CBPR", "APEC Privacy Framework"],
  },
  {
    id: "uae-vara-startup",
    region: "uae",
    title: "VARA Licensing for Crypto Startup",
    subtitle: "Dubai Virtual Assets Regulatory Authority",
    industry: "Virtual Asset Service Provider",
    companyType: "Crypto Startup",
    icon: Target,
    challenges: [
      "VARA license application complexity",
      "Virtual asset classification requirements",
      "Governance and operational requirements",
      "Consumer protection obligations",
      "Marketing and promotion restrictions",
    ],
    solutions: [
      "VARA application workflow with document checklist",
      "Asset classification matrix and risk assessment",
      "Governance policy generation aligned to VARA",
      "Consumer protection disclosure generator",
      "Marketing compliance review automation",
    ],
    outcomes: {
      riskReduction: "72%",
      auditPrepTime: "16 weeks to 6 weeks",
      complianceScore: "90%",
      keyMetric: "VARA license in 120 days",
    },
    regulations: ["VARA", "UAE AML", "CBUAE"],
  },
  {
    id: "uae-adgm-institutional",
    region: "uae",
    title: "ADGM Compliance for Institutional Investors",
    subtitle: "Abu Dhabi Global Market Framework",
    industry: "Institutional Asset Management",
    companyType: "Regulated Fund Manager",
    icon: Building2,
    challenges: [
      "FSRA license for digital asset activities",
      "Institutional custody requirements",
      "AML framework for sophisticated investors",
      "Regulatory reporting to ADGM",
      "Technology governance standards",
    ],
    solutions: [
      "FSRA application package with evidence bundle",
      "Custody control framework assessment",
      "Institutional AML program with FATF alignment",
      "Automated regulatory reporting dashboard",
      "Technology risk assessment aligned to ADGM",
    ],
    outcomes: {
      riskReduction: "76%",
      auditPrepTime: "12 weeks to 4 weeks",
      complianceScore: "93%",
      keyMetric: "$500M AUM compliant",
    },
    regulations: ["ADGM FSRA", "FATF", "UAE Federal AML"],
  },
];

const regionInfo = {
  eu: {
    name: "European Union",
    flag: "EU",
    description: "MiCA, DORA, and GDPR compliance for blockchain and",
    color: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
    borderColor: "border-blue-500/30",
  },
  uk: {
    name: "United Kingdom",
    flag: "UK",
    description: "FCA registration and UK GDPR compliance post-Brexit",
    color: "bg-red-500/10 text-red-700 dark:text-red-400",
    borderColor: "border-red-500/30",
  },
  us: {
    name: "United States",
    flag: "US",
    description: "SOC 2, CCPA, HIPAA and federal compliance frameworks",
    color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400",
    borderColor: "border-indigo-500/30",
  },
  singapore: {
    name: "Singapore",
    flag: "SG",
    description: "MAS PSA licensing and PDPA for APAC expansion",
    color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    borderColor: "border-emerald-500/30",
  },
  uae: {
    name: "United Arab Emirates",
    flag: "UAE",
    description: "VARA and ADGM frameworks for Middle East crypto",
    color: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    borderColor: "border-amber-500/30",
  },
};

function ScenarioCard({ scenario }: { scenario: RegionalScenario }) {
  const { toast } = useToast();
  const Icon = scenario.icon;
  const region = regionInfo[scenario.region];

  return (
    <Card
      className="hover-elevate flex flex-col h-full"
      data-testid={`card-scenario-${scenario.id}`}
    >
      {" "}
      <CardHeader className="pb-3">
        {" "}
        <div className="flex items-start gap-3 flex-wrap">
          {" "}
          <div className="p-2.5 rounded-lg bg-primary/10 shrink-0">
            {" "}
            <Icon className="h-5 w-5 text-primary" />{" "}
          </div>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {" "}
              <Badge
                variant="outline"
                className={`${region.color} border-0 text-xs`}
                data-testid={`badge-region-${scenario.id}`}
              >
                {" "}
                {region.flag}
              </Badge>{" "}
              <Badge
                variant="secondary"
                className="text-xs"
                data-testid={`badge-industry-${scenario.id}`}
              >
                {" "}
                {scenario.industry}
              </Badge>{" "}
            </div>{" "}
            <CardTitle className="text-base leading-tight">{scenario.title}</CardTitle>{" "}
            <CardDescription className="text-xs mt-1">{scenario.subtitle}</CardDescription>{" "}
          </div>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="flex-1 flex flex-col space-y-4">
        {" "}
        <div>
          {" "}
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
            {" "}
            <Building2 className="h-3 w-3" /> Company Type
          </div>{" "}
          <p className="text-sm">{scenario.companyType}</p>{" "}
        </div>{" "}
        <div>
          {" "}
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
            {" "}
            <AlertTriangle className="h-3 w-3" /> Key Compliance Challenges
          </div>{" "}
          <ul className="space-y-1">
            {" "}
            {scenario.challenges.slice(0, 3).map((challenge, i) => (
              <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                {" "}
                <span className="text-primary mt-0.5">-</span> {challenge}
              </li>
            ))}
            {scenario.challenges.length > 3 && (
              <li className="text-xs text-muted-foreground">
                +{scenario.challenges.length - 3} more
              </li>
            )}
          </ul>{" "}
        </div>{" "}
        <div>
          {" "}
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
            {" "}
            <Zap className="h-3 w-3" /> Halogate Solutions
          </div>{" "}
          <ul className="space-y-1">
            {" "}
            {scenario.solutions.slice(0, 3).map((solution, i) => (
              <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                {" "}
                <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0 mt-0.5" /> {solution}
              </li>
            ))}
          </ul>{" "}
        </div>{" "}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t">
          {" "}
          <div className="text-center p-2 rounded-md bg-muted/50">
            {" "}
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-0.5">
              {" "}
              <TrendingDown className="h-3 w-3" /> Risk Reduction
            </div>{" "}
            <p
              className="text-lg font-bold text-emerald-500"
              data-testid={`text-risk-reduction-${scenario.id}`}
            >
              {" "}
              {scenario.outcomes.riskReduction}
            </p>{" "}
          </div>{" "}
          <div className="text-center p-2 rounded-md bg-muted/50">
            {" "}
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-0.5">
              {" "}
              <Clock className="h-3 w-3" /> Audit Prep
            </div>{" "}
            <p className="text-xs font-semibold" data-testid={`text-audit-prep-${scenario.id}`}>
              {" "}
              {scenario.outcomes.auditPrepTime}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex flex-wrap gap-1.5">
          {" "}
          {scenario.regulations.map((reg) => (
            <Badge key={reg} variant="outline" className="text-xs">
              {" "}
              {reg}
            </Badge>
          ))}
        </div>{" "}
        <div className="mt-auto pt-3 flex gap-2">
          {" "}
          {scenario.demoPath ? (
            <Button asChild className="flex-1" data-testid={`button-launch-demo-${scenario.id}`}>
              <Link href={scenario.demoPath}>
                {" "}
                <Play className="h-3.5 w-3.5 mr-1.5" /> Launch Demo
              </Link>
            </Button>
          ) : (
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() =>
                toast({
                  title: "Demo Requested",
                  description: `A specialist will contact you to demonstrate ${scenario.title}.`,
                })
              }
              data-testid={`button-request-demo-${scenario.id}`}
            >
              {" "}
              <FileCheck className="h-3.5 w-3.5 mr-1.5" /> Request Demo
            </Button>
          )}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function RegionSection({
  region,
  scenarios,
}: {
  region: keyof typeof regionInfo;
  scenarios: RegionalScenario[];
}) {
  const info = regionInfo[region];

  return (
    <div className="space-y-4" data-testid={`section-region-${region}`}>
      {" "}
      <div className="flex items-center gap-3">
        {" "}
        <Badge variant="outline" className={`${info.color} border-0 px-3 py-1 text-sm font-medium`}>
          {" "}
          {info.flag}
        </Badge>{" "}
        <div>
          {" "}
          <h3 className="text-lg font-semibold">{info.name}</h3>{" "}
          <p className="text-sm text-muted-foreground">{info.description}</p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {" "}
        {scenarios.map((scenario) => (
          <ScenarioCard key={scenario.id} scenario={scenario} />
        ))}
      </div>{" "}
    </div>
  );
}

export default function RegionalDemos() {
  const [activeTab, setActiveTab] = useState<string>("all");

  const euScenarios = regionalScenarios.filter((s) => s.region === "eu");
  const ukScenarios = regionalScenarios.filter((s) => s.region === "uk");
  const usScenarios = regionalScenarios.filter((s) => s.region === "us");
  const sgScenarios = regionalScenarios.filter((s) => s.region === "singapore");
  const uaeScenarios = regionalScenarios.filter((s) => s.region === "uae");

  const regionCounts = {
    all: regionalScenarios.length,
    eu: euScenarios.length,
    uk: ukScenarios.length,
    us: usScenarios.length,
    singapore: sgScenarios.length,
    uae: uaeScenarios.length,
  };

  return (
    <div className="min-h-screen bg-background" data-testid="regional-demos-page">
      {" "}
      <SampleDataBanner
        message="These demo scenarios showcase Halogate's regional compliance capabilities. No real data is created or stored."
        className="mx-6 mt-4"
        data-testid="banner-sample-regional"
      />{" "}
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {" "}
        <div className="flex items-center gap-4">
          {" "}
          <Button
            variant="ghost"
            size="icon"
            data-testid="button-back-demos"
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
              <Globe className="h-8 w-8 text-primary" />{" "}
            </div>{" "}
            <div>
              {" "}
              <h1 className="text-2xl font-bold" data-testid="text-page-title">
                {" "}
                Regional Compliance Demos
              </h1>{" "}
              <p className="text-muted-foreground">Industry-specific compliance scenarios</p>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {" "}
          {Object.entries(regionInfo).map(([key, info]) => (
            <Card
              key={key}
              className={`cursor-pointer transition-all hover-elevate ${activeTab === key ? `ring-2 ring-primary ${info.borderColor}` : ""}`}
              onClick={() => setActiveTab(key)}
              data-testid={`card-region-filter-${key}`}
            >
              {" "}
              <CardContent className="p-4 text-center">
                {" "}
                <Badge variant="outline" className={`${info.color} border-0 mb-2`}>
                  {" "}
                  {info.flag}
                </Badge>{" "}
                <p className="text-sm font-medium">{info.name}</p>{" "}
                <p className="text-xs text-muted-foreground">
                  {regionCounts[key as keyof typeof regionCounts]} scenarios
                </p>{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>{" "}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {" "}
          <TabsList className="grid grid-cols-6 w-full max-w-2xl" data-testid="tabs-region-filter">
            {" "}
            <TabsTrigger value="all" data-testid="tab-all">
              {" "}
              All ({regionCounts.all})
            </TabsTrigger>{" "}
            <TabsTrigger value="eu" data-testid="tab-eu">
              {" "}
              EU ({regionCounts.eu})
            </TabsTrigger>{" "}
            <TabsTrigger value="uk" data-testid="tab-uk">
              {" "}
              UK ({regionCounts.uk})
            </TabsTrigger>{" "}
            <TabsTrigger value="us" data-testid="tab-us">
              {" "}
              US ({regionCounts.us})
            </TabsTrigger>{" "}
            <TabsTrigger value="singapore" data-testid="tab-singapore">
              {" "}
              SG ({regionCounts.singapore})
            </TabsTrigger>{" "}
            <TabsTrigger value="uae" data-testid="tab-uae">
              {" "}
              UAE ({regionCounts.uae})
            </TabsTrigger>{" "}
          </TabsList>{" "}
          <TabsContent value="all" className="space-y-8">
            {" "}
            <RegionSection region="eu" scenarios={euScenarios} />{" "}
            <RegionSection region="uk" scenarios={ukScenarios} />{" "}
            <RegionSection region="us" scenarios={usScenarios} />{" "}
            <RegionSection region="singapore" scenarios={sgScenarios} />{" "}
            <RegionSection region="uae" scenarios={uaeScenarios} />{" "}
          </TabsContent>{" "}
          <TabsContent value="eu">
            {" "}
            <RegionSection region="eu" scenarios={euScenarios} />{" "}
          </TabsContent>{" "}
          <TabsContent value="uk">
            {" "}
            <RegionSection region="uk" scenarios={ukScenarios} />{" "}
          </TabsContent>{" "}
          <TabsContent value="us">
            {" "}
            <RegionSection region="us" scenarios={usScenarios} />{" "}
          </TabsContent>{" "}
          <TabsContent value="singapore">
            {" "}
            <RegionSection region="singapore" scenarios={sgScenarios} />{" "}
          </TabsContent>{" "}
          <TabsContent value="uae">
            {" "}
            <RegionSection region="uae" scenarios={uaeScenarios} />{" "}
          </TabsContent>{" "}
        </Tabs>{" "}
        <Card className="bg-muted/30" data-testid="card-cta-section">
          {" "}
          <CardContent className="py-8 text-center">
            {" "}
            <h2 className="text-2xl font-bold mb-2">Need a Custom Regional Demo?</h2>{" "}
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Our compliance experts can create tailored
            </p>{" "}
            <div className="flex flex-wrap justify-center gap-4">
              {" "}
              <Button asChild data-testid="button-request-custom-demo">
                <Link href="/request-demo">
                  {" "}
                  Request Custom Demo
                  <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
              <Button variant="outline" asChild data-testid="button-view-all-demos">
                <Link href="/demos"> View All Demos</Link>
              </Button>{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
    </div>
  );
}
