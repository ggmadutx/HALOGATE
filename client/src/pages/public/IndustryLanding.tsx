import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Link } from "wouter";
import { PLATFORM_STATS } from "@/lib/platform-constants";
import {
  Shield,
  Zap,
  Clock,
  CheckCircle2,
  ArrowRight,
  Building2,
  Coins,
  Lock,
  Globe,
  Users,
  Scale,
  FileText,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

interface IndustryContent {
  title: string;
  subtitle: string;
  icon: typeof Building2;
  heroText: string;
  challenges: { title: string; description: string }[];
  regulations: { name: string; deadline?: string; urgency: "critical" | "high" | "medium" }[];
  features: { title: string; description: string; icon: typeof Shield }[];
  stats: { value: string; label: string }[];
  cta: { primary: string; secondary: string };
}

const industryContent: Record<string, IndustryContent> = {
  exchange: {
    title: "Cryptocurrency Exchange",
    subtitle: "Compliance Built for High-Volume Trading Platforms",
    icon: Coins,
    heroText:
      "Exchanges face the most stringent regulatory requirements in crypto. MiCA authorization, Travel Rule compliance, and real-time AML monitoring are now table stakes.",
    challenges: [
      {
        title: "MiCA Authorization",
        description: "July 2025 deadline for EU CASP licensing requires",
      },
      {
        title: "Travel Rule Compliance",
        description: "FATF requirements demand originator and beneficiary data exchange",
      },
      {
        title: "High Transaction Volume",
        description: "AML/KYC processes must scale to millions of transactions",
      },
      {
        title: "Multi-Jurisdiction Operations",
        description: "Operating across borders means simultaneous compliance with dozens",
      },
    ],
    regulations: [
      { name: "MiCA", deadline: "July 2025", urgency: "critical" },
      { name: "DORA", deadline: "January 2025", urgency: "critical" },
      { name: "Travel Rule (FATF)", urgency: "high" },
      { name: "GDPR", urgency: "high" },
      { name: "Local VASP Licensing", urgency: "high" },
    ],
    features: [
      {
        title: "MiCA Readiness Assessment",
        description: "Automated gap analysis against all MiCA requirements with",
        icon: FileText,
      },
      {
        title: "Travel Rule Automation",
        description: "IVMS101 message generation and VASP counterparty verification",
        icon: Globe,
      },
      {
        title: "Real-time AML Monitoring",
        description: "Transaction screening and suspicious activity detection",
        icon: Shield,
      },
      {
        title: "Multi-Jurisdiction Mapping",
        description: "Unified compliance view",
        icon: Building2,
      },
    ],
    stats: [
      { value: PLATFORM_STATS.controls, label: "Pre-built controls" },
      { value: PLATFORM_STATS.frameworks, label: "Regulatory frameworks" },
      { value: "72hrs", label: "Breach notification" },
      { value: "90%", label: "Automation rate" },
    ],
    cta: { primary: "Start MiCA Assessment", secondary: "Calculate ROI" },
  },
  defi: {
    title: "DeFi Protocol",
    subtitle: "Decentralized Doesn't Mean Unregulated",
    icon: Zap,
    heroText:
      "DeFi protocols are increasingly under regulatory scrutiny. Smart contract security, governance token compliance, and user protection are now essential for sustainable growth.",
    challenges: [
      {
        title: "Smart Contract Security",
        description: "Vulnerabilities can lead to exploits, regulatory action, and",
      },
      {
        title: "Governance Token Compliance",
        description: "Token distributions may trigger securities regulations in multiple",
      },
      {
        title: "Protocol Transparency",
        description: "Regulators expect clear documentation of how protocols operate",
      },
      {
        title: "User Protection",
        description: "DeFi must implement consumer protections similar to traditional",
      },
    ],
    regulations: [
      { name: "EU AI Act (for AI-powered DeFi)", urgency: "high" },
      { name: "SEC Securities Laws", urgency: "high" },
      { name: "CFTC Commodity Regulations", urgency: "medium" },
      { name: "MiCA (DeFi provisions)", urgency: "high" },
    ],
    features: [
      {
        title: "Smart Contract Audit Prep",
        description: "Security vulnerability scanning and audit package generation",
        icon: Lock,
      },
      {
        title: "DAO Governance Framework",
        description: "Token holder rights mapping and voting mechanism compliance",
        icon: Users,
      },
      {
        title: "Protocol Documentation",
        description: "Auto-generated risk disclosures and operational documentation",
        icon: FileText,
      },
      {
        title: "On-chain Compliance Proof",
        description: "Merkle tree audit trails for regulatory evidence",
        icon: Shield,
      },
    ],
    stats: [
      { value: "8", label: "Blockchain demos" },
      { value: "120+", label: "Automated workflows" },
      { value: PLATFORM_STATS.policyTemplates, label: "Policy templates" },
      { value: "24/7", label: "Monitoring" },
    ],
    cta: { primary: "Assess Protocol Risks", secondary: "View Smart Contract Demo" },
  },
  custodian: {
    title: "Digital Asset Custodian",
    subtitle: "Institutional-Grade Compliance for Asset Safeguarding",
    icon: Lock,
    heroText:
      "Custodians are the backbone of institutional crypto adoption. Regulatory requirements for client asset protection, operational resilience, and governance are becoming stricter.",
    challenges: [
      {
        title: "Asset Segregation",
        description: "Regulators require provable separation of client and company",
      },
      {
        title: "Operational Resilience",
        description: "DORA and similar regulations demand ICT risk management",
      },
      {
        title: "SOC 2 / ISO 27001",
        description: "Institutional clients require third-party audit certifications",
      },
      {
        title: "Insurance Requirements",
        description: "Cold storage and hot wallet coverage requirements vary",
      },
    ],
    regulations: [
      { name: "DORA", deadline: "January 2025", urgency: "critical" },
      { name: "SEC Custody Rule", deadline: "October 2025", urgency: "high" },
      { name: "MiCA (Custodian provisions)", deadline: "July 2025", urgency: "critical" },
      { name: "SOC 2 Type II", urgency: "high" },
    ],
    features: [
      {
        title: "DORA Resilience Framework",
        description: "Complete ICT risk management and third-party oversight",
        icon: Shield,
      },
      {
        title: "Crypto-Shredding",
        description: "GDPR-compliant data deletion with cryptographic proof",
        icon: Lock,
      },
      {
        title: "Audit Evidence Library",
        description: "Automated evidence collection for SOC 2 and ISO",
        icon: FileText,
      },
      {
        title: "Reserve Attestation",
        description: "Proof of reserves with Merkle tree verification",
        icon: Scale,
      },
    ],
    stats: [
      { value: "100%", label: "Audit trail coverage" },
      { value: "FIPS 140-2", label: "HSM integration" },
      { value: "4hrs", label: "Incident response" },
      { value: PLATFORM_STATS.integrations, label: "Integrations" },
    ],
    cta: { primary: "Start DORA Assessment", secondary: "Schedule Demo" },
  },
  dao: {
    title: "DAO & Governance",
    subtitle: "Compliance for Decentralized Organizations",
    icon: Users,
    heroText:
      "DAOs are pioneering new organizational structures, but regulatory frameworks are catching up. Token holder rights, treasury management, and governance transparency are now compliance requirements.",
    challenges: [
      {
        title: "Legal Entity Status",
        description: "Unclear legal standing creates liability for token holders",
      },
      {
        title: "Token Classification",
        description: "Governance tokens may be classified as securities in",
      },
      {
        title: "Treasury Governance",
        description: "Multi-sig controls and spending transparency are increasingly required",
      },
      {
        title: "Voting Compliance",
        description: "Proposal processes must meet regulatory standards for investor",
      },
    ],
    regulations: [
      { name: "Wyoming DAO LLC Act", urgency: "medium" },
      { name: "SEC Securities Laws", urgency: "high" },
      { name: "MiCA (DAO provisions)", urgency: "high" },
      { name: "Tax Reporting Requirements", urgency: "medium" },
    ],
    features: [
      {
        title: "DAO Governance Framework",
        description: "Token holder rights mapping and voting mechanism documentation",
        icon: Users,
      },
      {
        title: "Treasury Controls",
        description: "Multi-sig governance and spending policy documentation",
        icon: Lock,
      },
      {
        title: "Proposal Compliance",
        description: "Automated compliance checks for governance proposals",
        icon: FileText,
      },
      {
        title: "Member Rights Documentation",
        description: "Clear articulation of token holder rights and responsibilities",
        icon: Scale,
      },
    ],
    stats: [
      { value: "Multi-sig", label: "Treasury integration" },
      { value: "On-chain", label: "Compliance proofs" },
      { value: "Real-time", label: "Governance monitoring" },
      { value: "49", label: "DAO workflows" },
    ],
    cta: { primary: "Assess DAO Compliance", secondary: "View Governance Demo" },
  },
  enterprise: {
    title: "Enterprise & Traditional Business",
    subtitle: "Privacy Compliance for Every Organization",
    icon: Building2,
    heroText:
      "Whether you're in healthcare, finance, retail, or technology, privacy regulations apply to your business. GDPR, CCPA, HIPAA, and SOC 2 requirements affect organizations of all sizes across every industry.",
    challenges: [
      {
        title: "Multi-Regulation Compliance",
        description: "Organizations must comply with GDPR, CCPA, HIPAA, and",
      },
      { title: "Data Subject Requests", description: "Managing DSARs" },
      {
        title: "Third-Party Risk",
        description: "Vendor and supplier data handling creates shared liability",
      },
      { title: "Audit Readiness", description: "SOC 2 and ISO 27001 audits require continuous" },
    ],
    regulations: [
      { name: "GDPR", urgency: "high" },
      { name: "CCPA/CPRA", urgency: "high" },
      { name: "HIPAA", urgency: "high" },
      { name: "SOC 2 Type II", urgency: "high" },
      { name: "ISO 27001", urgency: "medium" },
      { name: "PCI DSS", urgency: "medium" },
    ],
    features: [
      {
        title: "Automated DSAR Management",
        description: "End-to-end data subject request handling with deadline tracking",
        icon: FileText,
      },
      {
        title: "Privacy Impact Assessments",
        description: "Structured PIAs and DPIAs for new processing activities",
        icon: Shield,
      },
      {
        title: "Vendor Risk Management",
        description: "Third-party due diligence and ongoing monitoring",
        icon: Building2,
      },
      {
        title: "Continuous Audit Evidence",
        description: "Automated evidence collection for SOC 2 and ISO",
        icon: Scale,
      },
    ],
    stats: [
      { value: PLATFORM_STATS.controls, label: "Pre-built controls" },
      { value: PLATFORM_STATS.policyTemplates, label: "Policy templates" },
      { value: PLATFORM_STATS.integrations, label: "Integrations" },
      { value: PLATFORM_STATS.frameworks, label: "Frameworks" },
    ],
    cta: { primary: "Start Compliance Assessment", secondary: "Calculate ROI" },
  },
};

export default function IndustryLanding() {
  const { industry } = useParams<{ industry: string }>();

  const content = industryContent[industry || "exchange"] || industryContent.exchange;

  const breadcrumbs = [{ label: "Industries" }, { label: content.title }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <main className="relative z-10">
        {" "}
        <section className="container py-16">
          {" "}
          <div className="max-w-4xl mx-auto text-center">
            {" "}
            <div className="flex items-center justify-center gap-3 mb-6">
              {" "}
              <div className="p-3 rounded-md bg-primary/10">
                {" "}
                <content.icon className="h-8 w-8 text-primary" />{" "}
              </div>{" "}
            </div>{" "}
            <Badge variant="outline" className="mb-4">
              {content.title}
            </Badge>{" "}
            <h1 className="text-4xl font-bold mb-4">{content.subtitle}</h1>{" "}
            <p className="text-xl text-muted-foreground mb-8">{content.heroText}</p>{" "}
            <div className="flex gap-4 justify-center flex-wrap">
              {" "}
              <Button size="lg" asChild data-testid="button-primary-cta">
                <Link href="/compliance-gap-assessment">
                  {" "}
                  {content.cta.primary} <ArrowRight className="ml-2 h-4 w-4" />{" "}
                </Link>
              </Button>{" "}
              <Button size="lg" variant="outline" asChild data-testid="button-secondary-cta">
                <Link href="/roi-calculator">{content.cta.secondary}</Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="container py-12">
          {" "}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {" "}
            {content.stats.map((stat, i) => (
              <Card key={i} className="text-center">
                {" "}
                <CardContent className="pt-6">
                  {" "}
                  <div className="text-3xl font-bold text-primary">{stat.value}</div>{" "}
                  <div className="text-sm text-muted-foreground">{stat.label}</div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="container py-12">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-center mb-8">Key Compliance Challenges</h2>{" "}
            <div className="grid md:grid-cols-2 gap-6">
              {" "}
              {content.challenges.map((challenge, i) => (
                <Card key={i}>
                  {" "}
                  <CardHeader>
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5" />{" "}
                      <div>
                        {" "}
                        <CardTitle className="text-lg">{challenge.title}</CardTitle>{" "}
                        <CardDescription className="mt-1">
                          {challenge.description}
                        </CardDescription>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="container py-12">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-center mb-8">Applicable Regulations</h2>{" "}
            <div className="flex flex-wrap gap-3 justify-center">
              {" "}
              {content.regulations.map((reg, i) => (
                <Badge
                  key={i}
                  variant={reg.urgency === "critical" ? "destructive" : "outline"}
                  className="text-sm py-2 px-4"
                >
                  {" "}
                  {reg.name}
                  {reg.deadline && <span className="ml-2 opacity-75">({reg.deadline})</span>}
                </Badge>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="container py-12">
          {" "}
          <div className="max-w-5xl mx-auto">
            {" "}
            <h2 className="text-2xl font-bold text-center mb-8">How Halogate Helps</h2>{" "}
            <div className="grid md:grid-cols-2 gap-6">
              {" "}
              {content.features.map((feature, i) => (
                <Card key={i}>
                  {" "}
                  <CardContent className="pt-6">
                    {" "}
                    <div className="flex items-start gap-4">
                      {" "}
                      <div className="p-2 rounded-md bg-primary/10 text-primary">
                        {" "}
                        <feature.icon className="h-5 w-5" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <h3 className="font-semibold mb-1">{feature.title}</h3>{" "}
                        <p className="text-sm text-muted-foreground">{feature.description}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>
              ))}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="container py-16">
          {" "}
          <Card className="max-w-4xl mx-auto">
            {" "}
            <CardContent className="pt-8 pb-8">
              {" "}
              <div className="text-center">
                {" "}
                <h2 className="text-2xl font-bold mb-4">Ready to get compliant?</h2>{" "}
                <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                  Start with a free compliance gap assessment and
                </p>{" "}
                <div className="flex gap-4 justify-center flex-wrap">
                  {" "}
                  <Button size="lg" asChild data-testid="button-free-assessment">
                    <Link href="/compliance-gap-assessment">
                      {" "}
                      <FileText className="mr-2 h-4 w-4" /> Free Assessment
                    </Link>
                  </Button>{" "}
                  <Button size="lg" variant="outline" asChild data-testid="button-pilot">
                    <Link href="/pilot">
                      {" "}
                      Start 30-Day Pilot <ArrowRight className="ml-2 h-4 w-4" />{" "}
                    </Link>
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
      </main>{" "}
    </PublicLayout>
  );
}
