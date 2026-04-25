import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  ArrowLeft,
  ArrowRight,
  Shield,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Calendar,
  Building2,
  Users,
  AlertTriangle,
  Globe,
  Scale,
  ShieldCheck,
  Brain,
  Fingerprint,
  TrendingUp,
  ExternalLink,
  Flame,
  Eye,
  Lock,
  Database,
  Cpu,
  Coins,
  FileWarning,
  Gavel,
  Target,
  Zap,
  BarChart3,
  Network,
  Sparkles,
  MapPin,
  Activity,
} from "lucide-react";

interface HotTopic {
  id: string;
  title: string;
  regulation: string;
  status: "active" | "upcoming" | "proposed";
  deadline?: string;
  description: string;
  impact: "critical" | "high" | "medium";
  industries: string[];
  keyRequirements: string[];
  icon: any;
  color: string;
}

const hotTopics: HotTopic[] = [
  {
    id: "eu-ai-act",
    title: "EU AI Act",
    regulation: "Regulation (EU) 2024/1689",
    status: "active",
    deadline: "August 2026 (High-Risk Systems)",
    description: "World's first AI regulation with risk-based framework",
    impact: "critical",
    industries: ["All Industries", "Healthcare", "Finance", "HR/Recruitment", "Government"],
    keyRequirements: [
      "AI system risk classification (Prohibited, High-Risk, Limited, Minimal)",
      "Conformity assessments and CE marking for high-risk AI",
      "Transparency requirements for AI-generated content",
      "Human oversight and fundamental rights assessments",
      "AI literacy training requirements for staff",
      "Technical documentation and post-market monitoring",
    ],
    icon: Brain,
    color: "from-violet-500 to-purple-600",
  },
  {
    id: "mica-dora",
    title: "MiCA & DORA",
    regulation: "EU Crypto & Digital Resilience",
    status: "active",
    deadline: "July 2026 (Full MiCA Enforcement)",
    description: "EU framework for digital asset service providers",
    impact: "critical",
    industries: ["Crypto/Web3", "DeFi", "Banking", "Insurance", "Fintech"],
    keyRequirements: [
      "CASP authorization and registration requirements",
      "ICT risk management and governance framework",
      "Digital resilience testing (TLPT for critical entities)",
      "4-hour major incident reporting to authorities",
      "Third-party ICT risk management (TPRM)",
      "Business continuity and disaster recovery plans",
    ],
    icon: Coins,
    color: "from-amber-500 to-orange-600",
  },
  {
    id: "nis2-directive",
    title: "NIS2 Directive",
    regulation: "Directive (EU) 2022/2555",
    status: "active",
    deadline: "October 2024 (Now Enforced)",
    description: "Expanded cybersecurity requirements for essential and important entities",
    impact: "critical",
    industries: ["Energy", "Transport", "Healthcare", "Digital Infrastructure", "Public Admin"],
    keyRequirements: [
      "Cybersecurity risk management measures",
      "24-hour early warning, 72-hour incident notification",
      "Supply chain security requirements",
      "Business continuity and crisis management",
      "Management body accountability and training",
      "Fines up to €10M or 2% global turnover",
    ],
    icon: ShieldCheck,
    color: "from-blue-500 to-cyan-600",
  },
  {
    id: "gdpr-enforcement",
    title: "GDPR Enforcement Wave",
    regulation: "Enhanced DPA Scrutiny",
    status: "active",
    description: "Record €4.5B+ in fines since inception",
    impact: "critical",
    industries: ["Tech", "AdTech", "E-commerce", "SaaS", "Healthcare"],
    keyRequirements: [
      "Data transfer mechanisms (SCCs, BCRs, DPF)",
      "Cookie consent and legitimate interest reviews",
      "Data subject rights automation (DSAR)",
      "Privacy by design and default",
      "DPO independence and resourcing",
      "Records of processing activities (RoPA)",
    ],
    icon: Shield,
    color: "from-blue-600 to-indigo-700",
  },
  {
    id: "us-state-privacy",
    title: "US Privacy Patchwork",
    regulation: "22 State Laws Active",
    status: "active",
    deadline: "Rolling Implementation 2024-2026",
    description: "22 US states now have privacy laws with",
    impact: "high",
    industries: ["E-commerce", "AdTech", "Retail", "Healthcare", "Finance"],
    keyRequirements: [
      "Universal opt-out preference signals",
      "State-specific privacy notices",
      "Sensitive data consent requirements",
      "Sale/share of data disclosures",
      "Consumer rights request workflows",
      "Data minimization and retention limits",
    ],
    icon: MapPin,
    color: "from-red-500 to-rose-600",
  },
  {
    id: "eu-data-act",
    title: "EU Data Act",
    regulation: "Regulation (EU) 2023/2854",
    status: "active",
    deadline: "September 2025 (Full Application)",
    description: "New rules on data access, sharing, and portability",
    impact: "high",
    industries: ["IoT", "Cloud Services", "Manufacturing", "Automotive", "Smart Home"],
    keyRequirements: [
      "User data access rights for IoT products",
      "B2B data sharing obligations",
      "Cloud switching and interoperability",
      "Protection against unfair contract terms",
      "Government access to private sector data",
      "Smart contract requirements",
    ],
    icon: Network,
    color: "from-teal-500 to-emerald-600",
  },
  {
    id: "childrens-privacy",
    title: "Children's Online Safety",
    regulation: "COPPA 2.0, KOSA, UK AADC",
    status: "active",
    deadline: "2026 (Enhanced Enforcement)",
    description: "Global wave of children's privacy and safety laws",
    impact: "critical",
    industries: ["Social Media", "Gaming", "EdTech", "Entertainment", "E-commerce"],
    keyRequirements: [
      "Age verification and assurance mechanisms",
      "Parental consent workflows (under 13/16)",
      "Default privacy-protective settings",
      "Prohibition on behavioral advertising to minors",
      "Child-friendly privacy notices",
      "Design code compliance assessments",
    ],
    icon: Eye,
    color: "from-pink-500 to-rose-600",
  },
  {
    id: "biometric-privacy",
    title: "Biometric Regulations",
    regulation: "BIPA, EU AI Act, State Laws",
    status: "active",
    description: "Biometric data faces strictest regulatory scrutiny",
    impact: "high",
    industries: ["Security", "Retail", "Healthcare", "Finance", "Workplace"],
    keyRequirements: [
      "Written biometric data policies",
      "Informed consent before collection",
      "Purpose limitation documentation",
      "Secure storage and encryption",
      "Retention and destruction schedules",
      "Third-party sharing restrictions",
    ],
    icon: Fingerprint,
    color: "from-purple-500 to-violet-600",
  },
  {
    id: "healthcare-privacy",
    title: "Healthcare Privacy Evolution",
    regulation: "HIPAA + State Health Laws",
    status: "active",
    description: "HIPAA Security Rule updates pending",
    impact: "critical",
    industries: ["Healthcare", "Health Tech", "Pharma", "Insurance", "Wellness"],
    keyRequirements: [
      "Updated HIPAA Security Rule compliance",
      "Health app breach notification (FTC)",
      "Reproductive health data protections",
      "Consumer health data consent (WA, NV)",
      "Telehealth privacy requirements",
      "PHI access and audit controls",
    ],
    icon: Activity,
    color: "from-green-500 to-emerald-600",
  },
  {
    id: "cross-border",
    title: "Cross-Border Transfers",
    regulation: "DPF, SCCs, BCRs, Adequacy",
    status: "active",
    description: "EU-US Data Privacy Framework operational but faces legal",
    impact: "high",
    industries: ["Cloud Services", "SaaS", "Multinationals", "BPO", "Finance"],
    keyRequirements: [
      "Transfer impact assessments (TIAs)",
      "Standard Contractual Clauses (2021 version)",
      "Supplementary measures documentation",
      "DPF certification and re-certification (US)",
      "Third-country adequacy monitoring",
      "Data localization requirement mapping",
    ],
    icon: Globe,
    color: "from-sky-500 to-blue-600",
  },
];

const globalRegions = [
  {
    name: "European Union",
    laws: ["GDPR", "EU AI Act", "DSA/DMA", "NIS2", "MiCA", "DORA", "Data Act"],
    status: "Strictest",
    fines: "€4.5B+",
    color: "from-blue-500 to-indigo-600",
    description: "Most regulatory framework globally",
  },
  {
    name: "United States",
    laws: ["22 State Laws", "HIPAA", "COPPA", "BIPA", "FCRA"],
    status: "Fragmented",
    fines: "$2B+",
    color: "from-red-500 to-rose-600",
    description: "Patchwork of state and sector-specific laws",
  },
  {
    name: "United Kingdom",
    laws: ["UK GDPR", "DPA 2018", "Online Safety Act", "PECR"],
    status: "Evolving",
    fines: "£100M+",
    color: "from-purple-500 to-violet-600",
    description: "Post-Brexit divergence with business-friendly reforms",
  },
  {
    name: "China",
    laws: ["PIPL", "DSL", "CSL", "AI Regulations"],
    status: "Strict",
    fines: "¥50M+",
    color: "from-amber-500 to-orange-600",
    description: "Data localization and cross-border transfer restrictions",
  },
  {
    name: "Brazil",
    laws: ["LGPD", "AI Bill (proposed)"],
    status: "Active",
    fines: "R$50M",
    color: "from-green-500 to-emerald-600",
    description: "GDPR-inspired with aggressive ANPD enforcement",
  },
  {
    name: "India",
    laws: ["DPDP Act 2023", "IT Rules"],
    status: "New",
    fines: "₹250Cr",
    color: "from-orange-500 to-red-600",
    description: "Implementing new privacy framework",
  },
];

const enforcementActions = [
  {
    company: "Meta",
    amount: "€1.2B",
    regulation: "GDPR",
    reason: "US data transfers without adequate safeguards",
    date: "2023",
    authority: "Irish DPC",
  },
  {
    company: "Amazon",
    amount: "€746M",
    regulation: "GDPR",
    reason: "Behavioral advertising without valid consent",
    date: "2021",
    authority: "Luxembourg CNPD",
  },
  {
    company: "Meta (Instagram)",
    amount: "€405M",
    regulation: "GDPR",
    reason: "Children's data processing violations",
    date: "2023",
    authority: "Irish DPC",
  },
  {
    company: "TikTok",
    amount: "€345M",
    regulation: "GDPR",
    reason: "Children's privacy settings defaults",
    date: "2023",
    authority: "Irish DPC",
  },
  {
    company: "Clearview AI",
    amount: "€25M+",
    regulation: "GDPR",
    reason: "Biometric scraping without consent",
    date: "2022-2024",
    authority: "Multiple DPAs",
  },
  {
    company: "BIPA Settlements",
    amount: "$2B+",
    regulation: "BIPA",
    reason: "Biometric consent violations",
    date: "2019-2025",
    authority: "Illinois Courts",
  },
];

const upcomingRegulations = [
  {
    name: "ePrivacy Regulation",
    region: "EU",
    expected: "2026-2027",
    description: "Cookie and electronic communications reform",
    impact: "high",
  },
  {
    name: "US Federal Privacy (APRA)",
    region: "US",
    expected: "Uncertain",
    description: "Proposed federal privacy law — stalled in Congress, timeline unclear",
    impact: "critical",
  },
  {
    name: "UK Data Use and Access (DUA) Act",
    region: "UK",
    expected: "2025",
    description: "Post-Brexit data protection reform replacing the DPDI Bill",
    impact: "medium",
  },
  {
    name: "India DPDP Rules",
    region: "India",
    expected: "2025",
    description: "Implementation rules for DPDP Act",
    impact: "high",
  },
  {
    name: "Canada CPPA",
    region: "Canada",
    expected: "2026",
    description: "PIPEDA replacement with AI provisions",
    impact: "high",
  },
  {
    name: "Brazil AI Framework",
    region: "Brazil",
    expected: "2026",
    description: "Risk-based AI governance law",
    impact: "medium",
  },
];

const halogateCapabilities = [
  {
    title: "75+ Framework Coverage",
    description:
      "Unified compliance across privacy, security, financial services, and AI governance",
    icon: Shield,
    stat: "75+",
    statLabel: "Frameworks",
  },
  {
    title: "2K+ Control Library",
    description: "Pre-mapped controls with automated evidence collection and gap analysis",
    icon: ShieldCheck,
    stat: "2,000+",
    statLabel: "Controls",
  },
  {
    title: "Chain Evidence Mesh",
    description: "Cryptographic compliance proofs",
    icon: Network,
    stat: "30",
    statLabel: "Networks",
  },
  {
    title: "AI Compliance Engine",
    description: "AI-powered gap resolution, policy generation, and risk assessment",
    icon: Brain,
    stat: "85%",
    statLabel: "Time Saved",
  },
  {
    title: "Automated DSARs",
    description: "Multi-channel intake with SLA tracking and identity verification",
    icon: Users,
    stat: "24h",
    statLabel: "Avg Response",
  },
  {
    title: "Regulatory Intelligence",
    description: "Real-time enforcement tracking and deadline monitoring",
    icon: TrendingUp,
    stat: "Daily",
    statLabel: "Updates",
  },
];

function HotTopicCard({ topic, index }: { topic: HotTopic; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const Icon = topic.icon;

  const impactColors = {
    critical: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
    high: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    medium: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  };

  return (
    <Card
      className="group relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover-elevate"
      data-testid={`card-topic-${topic.id}`}
    >
      {" "}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${topic.color} opacity-[0.03] group-hover:opacity-[0.06] transition-opacity`}
      />{" "}
      <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${topic.color}`} />{" "}
      <CardHeader className="cursor-pointer relative" onClick={() => setIsExpanded(!isExpanded)}>
        {" "}
        <div className="flex items-start gap-4">
          {" "}
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${topic.color} text-white shadow-lg flex-shrink-0`}
          >
            {" "}
            <Icon className="h-6 w-6" />{" "}
          </div>{" "}
          <div className="flex-1 min-w-0">
            {" "}
            <div className="flex items-center gap-2 flex-wrap mb-2">
              {" "}
              <Badge variant="outline" className={impactColors[topic.impact]}>
                {" "}
                {topic.impact === "critical" && <Flame className="h-3 w-3 mr-1" />}
                {topic.impact.charAt(0).toUpperCase() + topic.impact.slice(1)}
              </Badge>{" "}
              <Badge
                variant="outline"
                className={
                  topic.status === "active"
                    ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30"
                    : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30"
                }
              >
                {" "}
                {topic.status === "active" ? "Active Now" : "Upcoming"}
              </Badge>{" "}
            </div>{" "}
            <CardTitle className="text-lg leading-tight">{topic.title}</CardTitle>{" "}
            <CardDescription className="mt-1 text-sm">{topic.regulation}</CardDescription>{" "}
          </div>{" "}
          <div className="flex-shrink-0">
            {" "}
            {isExpanded ? (
              <ChevronDown className="h-5 w-5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            )}
          </div>{" "}
        </div>{" "}
      </CardHeader>{" "}
      {isExpanded && (
        <CardContent className="pt-0 relative">
          {" "}
          <p className="text-sm text-muted-foreground mb-4">{topic.description}</p>{" "}
          {topic.deadline && (
            <div className="flex items-center gap-2 text-sm mb-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
              {" "}
              <Clock className="h-4 w-4 text-primary flex-shrink-0" />{" "}
              <span className="font-medium">Key Deadline:</span>{" "}
              <span className="text-muted-foreground">{topic.deadline}</span>{" "}
            </div>
          )}
          <div className="mb-4">
            {" "}
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Affected Industries
            </p>{" "}
            <div className="flex flex-wrap gap-1.5">
              {" "}
              {topic.industries.map((industry) => (
                <Badge key={industry} variant="secondary" className="text-xs">
                  {" "}
                  {industry}
                </Badge>
              ))}
            </div>{" "}
          </div>{" "}
          <div>
            {" "}
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Key Requirements
            </p>{" "}
            <ul className="space-y-2">
              {" "}
              {topic.keyRequirements.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  {" "}
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />{" "}
                  <span className="text-muted-foreground">{req}</span>{" "}
                </li>
              ))}
            </ul>{" "}
          </div>{" "}
        </CardContent>
      )}
    </Card>
  );
}

export default function ComplianceGuide() {
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    document.title = "Privacy & Compliance Landscape 2026 | Halogate";

    const metaDescription = document.querySelector('meta[name="description"]');
    const content =
      "guide to global privacy and compliance regulations in 2026. EU AI Act, MiCA, DORA, NIS2, GDPR enforcement, US state laws, and emerging frameworks.";
    if (metaDescription) {
      metaDescription.setAttribute("content", content);
    } else {
      const meta = document.createElement("meta");
      meta.name = "description";
      meta.content = content;
      document.head.appendChild(meta);
    }
  }, []);

  const filteredTopics =
    activeTab === "all" ? hotTopics : hotTopics.filter((t) => t.impact === activeTab);

  const breadcrumbs = [{ label: "Resources", href: "/guides" }, { label: "Compliance Guide" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <main className="max-w-7xl mx-auto px-6 py-12" data-testid="compliance-guide-page">
        {" "}
        <div className="mb-8">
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
        <section className="text-center mb-16" data-testid="hero-section">
          {" "}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            {" "}
            <Sparkles className="h-4 w-4 text-primary" />{" "}
            <span className="text-sm font-medium text-primary">Updated for 2026</span>{" "}
          </div>{" "}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            {" "}
            Global Compliance
            <span className="block bg-gradient-to-r from-primary via-blue-500 to-purple-500 bg-clip-text text-transparent">
              {" "}
              Landscape 2026
            </span>{" "}
          </h1>{" "}
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Navigate the evolving regulatory environment with
          </p>{" "}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {" "}
            <Button size="lg" asChild data-testid="button-get-started">
              <a href="/pricing">
                {" "}
                Get Started with Halogate
                <ArrowRight className="ml-2 h-4 w-4" />{" "}
              </a>
            </Button>{" "}
            <Button size="lg" variant="outline" asChild data-testid="button-book-demo">
              <a href="/request-demo"> Book a Demo</a>
            </Button>{" "}
          </div>{" "}
        </section>{" "}
        <section
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
          data-testid="stats-section"
        >
          {" "}
          {[
            { value: "€4.5B+", label: "GDPR Fines to Date", icon: Gavel },
            { value: "22", label: "US State Privacy Laws", icon: MapPin },
            { value: "75+", label: "Global Frameworks", icon: Globe },
            { value: "24h", label: "NIS2 Incident Reporting", icon: Clock },
          ].map((stat, idx) => (
            <Card
              key={idx}
              className="text-center p-6 bg-card/50 backdrop-blur-sm border-border/50"
            >
              {" "}
              <stat.icon className="h-6 w-6 mx-auto mb-3 text-primary" />{" "}
              <div className="text-2xl md:text-3xl font-bold text-primary mb-1">{stat.value}</div>{" "}
              <div className="text-xs md:text-sm text-muted-foreground">{stat.label}</div>{" "}
            </Card>
          ))}
        </section>{" "}
        <section className="mb-16" id="hot-topics" data-testid="hot-topics-section">
          {" "}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            {" "}
            <div>
              {" "}
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Hot Topics 2026</h2>{" "}
              <p className="text-muted-foreground">
                Critical regulatory developments requiring immediate attention
              </p>{" "}
            </div>{" "}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
              {" "}
              <TabsList className="grid grid-cols-4 w-full md:w-auto">
                {" "}
                <TabsTrigger value="all" data-testid="tab-all">
                  All
                </TabsTrigger>{" "}
                <TabsTrigger value="critical" data-testid="tab-critical">
                  Critical
                </TabsTrigger>{" "}
                <TabsTrigger value="high" data-testid="tab-high">
                  High
                </TabsTrigger>{" "}
                <TabsTrigger value="medium" data-testid="tab-medium">
                  Medium
                </TabsTrigger>{" "}
              </TabsList>{" "}
            </Tabs>{" "}
          </div>{" "}
          <div className="grid md:grid-cols-2 gap-4">
            {" "}
            {filteredTopics.map((topic, idx) => (
              <HotTopicCard key={topic.id} topic={topic} index={idx} />
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-16" id="global-landscape" data-testid="global-landscape-section">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              Global Regulatory Landscape
            </h2>{" "}
            <p className="text-muted-foreground">
              Key jurisdictions and their privacy/compliance frameworks
            </p>{" "}
          </div>{" "}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            {globalRegions.map((region) => (
              <Card
                key={region.name}
                className="relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm"
                data-testid={`region-${region.name.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {" "}
                <div
                  className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${region.color}`}
                />{" "}
                <CardHeader className="pb-3">
                  {" "}
                  <div className="flex items-center justify-between gap-2">
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <Globe className="h-5 w-5 text-primary" /> {region.name}
                    </CardTitle>{" "}
                    <Badge variant="outline" className="text-xs font-medium">
                      {region.status}
                    </Badge>{" "}
                  </div>{" "}
                  <CardDescription className="text-xs">{region.description}</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent className="pt-0">
                  {" "}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {" "}
                    {region.laws.map((law) => (
                      <Badge key={law} variant="secondary" className="text-xs">
                        {" "}
                        {law}
                      </Badge>
                    ))}
                  </div>{" "}
                  <div className="text-sm">
                    {" "}
                    <span className="text-muted-foreground">Total Fines: </span>{" "}
                    <span className="font-semibold text-primary">{region.fines}</span>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-16" id="enforcement-trends" data-testid="enforcement-section">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Major Enforcement Actions</h2>{" "}
            <p className="text-muted-foreground">
              Record-breaking fines signaling regulatory priorities
            </p>{" "}
          </div>{" "}
          <div className="grid gap-3">
            {" "}
            {enforcementActions.map((action, idx) => (
              <Card
                key={idx}
                className="bg-card/50 backdrop-blur-sm border-border/50"
                data-testid={`enforcement-${idx}`}
              >
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500 font-bold text-sm flex-shrink-0">
                        {" "}
                        {action.amount}
                      </div>{" "}
                      <div>
                        {" "}
                        <div className="font-semibold">{action.company}</div>{" "}
                        <div className="text-sm text-muted-foreground">{action.reason}</div>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-3 text-sm">
                      {" "}
                      <Badge variant="outline">{action.regulation}</Badge>{" "}
                      <span className="text-muted-foreground">{action.authority}</span>{" "}
                      <span className="text-muted-foreground">{action.date}</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-16" id="upcoming-regulations" data-testid="upcoming-section">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <h2 className="text-2xl md:text-3xl font-bold mb-2">What's Coming Next</h2>{" "}
            <p className="text-muted-foreground">
              Proposed and upcoming regulations on the horizon
            </p>{" "}
          </div>{" "}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            {upcomingRegulations.map((reg, idx) => (
              <Card
                key={idx}
                className="bg-card/50 backdrop-blur-sm border-border/50 border-dashed"
                data-testid={`upcoming-${idx}`}
              >
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    {" "}
                    <div className="font-semibold">{reg.name}</div>{" "}
                    <Badge variant="outline" className="text-xs flex-shrink-0">
                      {reg.region}
                    </Badge>{" "}
                  </div>{" "}
                  <p className="text-sm text-muted-foreground mb-3">{reg.description}</p>{" "}
                  <div className="flex items-center justify-between text-xs">
                    {" "}
                    <span className="text-muted-foreground">Expected: {reg.expected}</span>{" "}
                    <Badge
                      variant="secondary"
                      className={
                        reg.impact === "critical"
                          ? "bg-red-500/10 text-red-600 dark:text-red-400"
                          : reg.impact === "high"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      }
                    >
                      {" "}
                      {reg.impact} impact
                    </Badge>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="mb-16" id="how-halogate-helps" data-testid="halogate-section">
          {" "}
          <div className="text-center mb-8">
            {" "}
            <h2 className="text-2xl md:text-3xl font-bold mb-2">How Halogate Helps</h2>{" "}
            <p className="text-muted-foreground">Enterprise-grade compliance automation</p>{" "}
          </div>{" "}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {" "}
            {halogateCapabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <Card
                  key={idx}
                  className="relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm group hover-elevate"
                  data-testid={`capability-${idx}`}
                >
                  {" "}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/10 transition-colors" />{" "}
                  <CardContent className="p-6 relative">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary flex-shrink-0">
                        {" "}
                        <Icon className="h-6 w-6" />{" "}
                      </div>{" "}
                      <div className="flex-1">
                        {" "}
                        <div className="font-semibold mb-1">{cap.title}</div>{" "}
                        <p className="text-sm text-muted-foreground mb-3">{cap.description}</p>{" "}
                        <div className="flex items-baseline gap-1">
                          {" "}
                          <span className="text-2xl font-bold text-primary">{cap.stat}</span>{" "}
                          <span className="text-xs text-muted-foreground">
                            {cap.statLabel}
                          </span>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              );
            })}
          </div>{" "}
          <Card
            className="bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 border-primary/20"
            data-testid="cta-card"
          >
            {" "}
            <CardContent className="p-8 text-center">
              {" "}
              <h3 className="text-xl md:text-2xl font-bold mb-3">
                Ready to Simplify Compliance?
              </h3>{" "}
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">Automate compliance</p>{" "}
              <div className="flex flex-wrap items-center justify-center gap-4">
                {" "}
                <Button size="lg" asChild data-testid="button-view-pricing">
                  <a href="/pricing">
                    {" "}
                    View Pricing
                    <ArrowRight className="ml-2 h-4 w-4" />{" "}
                  </a>
                </Button>{" "}
                <Button size="lg" variant="outline" asChild data-testid="button-demo">
                  <a href="/request-demo">
                    {" "}
                    Schedule Demo
                    <ExternalLink className="ml-2 h-4 w-4" />{" "}
                  </a>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
      </main>{" "}
    </PublicLayout>
  );
}
