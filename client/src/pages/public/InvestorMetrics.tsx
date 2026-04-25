import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  ArrowLeft,
  Shield,
  Database,
  Server,
  Layers,
  Link2,
  Lock,
  Cpu,
  Globe,
  Zap,
  CheckCircle2,
  Network,
  FileKey,
  Building2,
  Target,
} from "lucide-react";
const halogateLogoUrl = "/images/halogate-logo.jpg";

const controlsBreakdown = [
  { label: "Total Controls", value: 2143, color: "#64FFDA", percentage: 100 },
  { label: "Enterprise Controls", value: 1841, color: "#17B8A6", percentage: 85.9 },
  { label: "Compliance Controls", value: 276, color: "#4F9EFF", percentage: 12.9 },
  { label: "SOX Controls", value: 26, color: "#FFB020", percentage: 1.2 },
];

const frameworks = [
  "SOC 2",
  "ISO 27001",
  "GDPR",
  "HIPAA",
  "CCPA",
  "MiCA",
  "DORA",
  "PCI DSS",
  "VASP",
  "Travel Rule",
  "EU AI Act",
  "LGPD",
  "PDPA",
  "APPI",
  "NIS2",
  "SOX",
  "GLBA",
  "FERPA",
  "FedRAMP",
  "NIST CSF",
  "CIS",
];

const techDifferentiators = [
  {
    icon: Network,
    title: "Chain Evidence Mesh",
    description: "30+ blockchain networks with real-time compliance evidence collection",
    metric: "30+",
    metricLabel: "Networks",
  },
  {
    icon: FileKey,
    title: "Crypto-Shredding",
    description: "GDPR-compliant on-chain data erasure with cryptographic key destruction",
    metric: "100%",
    metricLabel: "GDPR Compliant",
  },
  {
    icon: Lock,
    title: "BYOK Encryption",
    description: "AWS KMS integration with customer-managed keys and sovereign",
    metric: "AES-256",
    metricLabel: "Encryption",
  },
  {
    icon: Building2,
    title: "Multi-Tenant Isolation",
    description: "Enterprise-grade tenant separation with dedicated encryption keys per",
    metric: "Row-Level",
    metricLabel: "Isolation",
  },
  {
    icon: Zap,
    title: "Automation Engine",
    description: "Pre-built integrations with compliance tools, cloud providers, and",
    metric: "170+",
    metricLabel: "Connectors",
  },
];

const architectureComponents = [
  { layer: "Frontend", tech: "React / TypeScript", icon: Globe, color: "#64FFDA" },
  { layer: "Backend", tech: "Node.js / Express", icon: Server, color: "#17B8A6" },
  { layer: "Database", tech: "PostgreSQL", icon: Database, color: "#4F9EFF" },
  { layer: "Blockchain", tech: "Multi-Chain Connectivity", icon: Link2, color: "#FFB020" },
  { layer: "AI Services", tech: "OpenAI / Anthropic", icon: Cpu, color: "#A855F7" },
];

const competitivePoints = [
  {
    title: "Purpose-Built for Blockchain Compliance",
    description: "Native support for crypto-specific regulations from architecture to",
  },
  {
    title: "Full MiCA/DORA Coverage from Day One",
    description: "Complete EU crypto regulation templates, controls, and evidence",
  },
  {
    title: "Crypto-Native vs. Adapted Legacy Tools",
    description: "Built by blockchain practitioners who understand on-chain data,",
  },
];

export default function InvestorMetrics() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-background text-slate-50">
      {" "}
      <header className="sticky top-0 z-50 border-b border-primary/25 bg-background/98 backdrop-blur-xl shadow-lg shadow-primary/5">
        {" "}
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-6 py-4">
          {" "}
          <div className="flex items-center gap-4">
            {" "}
            <a
              href="/"
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              data-testid="link-home-logo"
            >
              {" "}
              <img
                src={halogateLogoUrl}
                alt="Halogate"
                className="h-11 w-11 rounded-lg object-cover ring-2 ring-primary/40 shadow-md"
              />{" "}
              <span className="font-bold text-xl text-white">Halogate</span>{" "}
            </a>{" "}
          </div>{" "}
          <div className="flex items-center gap-3">
            {" "}
            <ThemeToggle />{" "}
            <Button
              variant="outline"
              size="sm"
              className="border-primary/50 text-primary bg-transparent font-semibold"
              asChild
            >
              <a href="/" data-testid="button-return-home">
                {" "}
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Home
              </a>
            </Button>{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      <div
        className="relative overflow-hidden py-20 md:py-28"
        style={{
          background: "linear-gradient(135deg, #0A192F 0%, #112240 40%, #1B3A5D 60%, #0A192F 100%)",
        }}
      >
        {" "}
        <div className="absolute inset-0 opacity-25">
          {" "}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `
 linear-gradient(rgba(100, 255, 218, 0.15) 1px, transparent 1px),
 linear-gradient(90deg, rgba(100, 255, 218, 0.15) 1px, transparent 1px)
 `,
              backgroundSize: "60px 60px",
            }}
          />{" "}
        </div>{" "}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[120px]" />{" "}
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />{" "}
        <div className="relative max-w-5xl mx-auto px-6 text-center">
          {" "}
          <div className="inline-flex items-center gap-3 mb-8">
            {" "}
            <div className="p-3 rounded-2xl bg-primary/15 border border-primary/30">
              {" "}
              <Target className="h-8 w-8 text-primary" />{" "}
            </div>{" "}
            <Badge
              variant="outline"
              className="border-primary/60 text-primary bg-primary/15 text-sm px-5 py-2 font-bold shadow-lg shadow-primary/10"
            >
              {" "}
              Investor Presentation
            </Badge>{" "}
          </div>{" "}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 bg-gradient-to-r from-white via-primary to-white bg-clip-text text-transparent leading-tight">
            {" "}
            Platform Metrics
          </h1>{" "}
          <p className="text-xl md:text-2xl text-slate-200 max-w-3xl mx-auto mb-10 leading-relaxed">
            {" "}
            Enterprise compliance platform with multi-framework controls library, privacy, security,
            and financial regulation in a single platform.
          </p>{" "}
          <div className="flex flex-wrap justify-center gap-4">
            {" "}
            <Badge className="bg-primary/25 text-primary border-2 border-primary/40 px-5 py-2.5 font-semibold shadow-lg">
              {" "}
              <Shield className="h-5 w-5 mr-2" /> Production Ready
            </Badge>{" "}
            <Badge className="bg-primary/25 text-primary border-2 border-primary/40 px-5 py-2.5 font-semibold shadow-lg">
              {" "}
              <Layers className="h-5 w-5 mr-2" /> 21 Frameworks
            </Badge>{" "}
            <Badge className="bg-primary/25 text-primary border-2 border-primary/40 px-5 py-2.5 font-semibold shadow-lg">
              {" "}
              <Database className="h-5 w-5 mr-2" /> 2,000+ Controls
            </Badge>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="max-w-7xl mx-auto px-6 py-16 space-y-20">
        {" "}
        <section>
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Controls Library Breakdown
            </h2>{" "}
            <p className="text-slate-400 text-lg">
              coverage across enterprise and compliance domains
            </p>{" "}
          </div>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {" "}
            {controlsBreakdown.map((item) => (
              <Card
                key={item.label}
                className="bg-card border-primary/20 text-white overflow-hidden"
              >
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex flex-col items-center text-center">
                    {" "}
                    <div
                      className="w-24 h-24 rounded-full mb-4 flex items-center justify-center relative"
                      style={{
                        background: `conic-gradient(${item.color} ${item.percentage * 3.6}deg, rgba(100,255,218,0.1) 0deg)`,
                      }}
                    >
                      {" "}
                      <div className="absolute inset-2 rounded-full bg-card flex items-center justify-center">
                        {" "}
                        <span className="text-2xl font-bold" style={{ color: item.color }}>
                          {" "}
                          {item.value.toLocaleString()}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                    <h3 className="font-semibold text-slate-200 mb-1">{item.label}</h3>{" "}
                    <p className="text-sm text-slate-400">
                      {item.percentage.toFixed(1)}% of total
                    </p>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
          <div className="mt-8 flex justify-center">
            {" "}
            <Card className="bg-card/80 border-primary/30 px-8 py-4">
              {" "}
              <div className="flex items-center gap-8">
                {" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="w-3 h-3 rounded-full bg-[#17B8A6]" />{" "}
                  <span className="text-slate-300 text-sm">Enterprise (85.9%)</span>{" "}
                </div>{" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="w-3 h-3 rounded-full bg-[#4F9EFF]" />{" "}
                  <span className="text-slate-300 text-sm">Compliance (12.9%)</span>{" "}
                </div>{" "}
                <div className="flex items-center gap-3">
                  {" "}
                  <div className="w-3 h-3 rounded-full bg-[#FFB020]" />{" "}
                  <span className="text-slate-300 text-sm">SOX (1.2%)</span>{" "}
                </div>{" "}
              </div>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
        <section>
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Framework Coverage
            </h2>{" "}
            <p className="text-slate-400 text-lg">
              21 compliance frameworks with mapped controls and evidence requirements
            </p>{" "}
          </div>{" "}
          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-3">
            {" "}
            {frameworks.map((framework) => (
              <Card
                key={framework}
                className="bg-card border-primary/20 hover:border-primary/50 transition-colors"
              >
                {" "}
                <CardContent className="p-4 text-center">
                  {" "}
                  <div className="flex items-center justify-center gap-2">
                    {" "}
                    <CheckCircle2 className="h-4 w-4 text-primary" />{" "}
                    <span className="text-sm font-medium text-white">{framework}</span>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section>
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Technology Differentiation
            </h2>{" "}
            <p className="text-slate-400 text-lg">
              Crypto-native capabilities that traditional GRC platforms cannot replicate
            </p>{" "}
          </div>{" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {" "}
            {techDifferentiators.map((item) => (
              <Card key={item.title} className="bg-card border-primary/20 text-white">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-start gap-4 mb-4">
                    {" "}
                    <div className="p-3 rounded-lg bg-primary/10 shrink-0">
                      {" "}
                      <item.icon className="h-6 w-6 text-primary" />{" "}
                    </div>{" "}
                    <div className="text-right ml-auto">
                      {" "}
                      <div className="text-2xl font-bold text-primary">{item.metric}</div>{" "}
                      <div className="text-xs text-slate-400 uppercase tracking-wide">
                        {item.metricLabel}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>{" "}
                  <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section>
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Platform Architecture
            </h2>{" "}
            <p className="text-slate-400 text-lg">
              Modern, scalable technology stack built for enterprise deployment
            </p>{" "}
          </div>{" "}
          <Card className="bg-card border-primary/20">
            {" "}
            <CardContent className="p-8">
              {" "}
              <div className="flex flex-col items-center">
                {" "}
                <div className="w-full max-w-4xl">
                  {" "}
                  <div className="relative">
                    {" "}
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-primary/30 to-primary/10 -translate-x-1/2" />{" "}
                    <div className="space-y-6">
                      {" "}
                      {architectureComponents.map((component, index) => (
                        <div
                          key={component.layer}
                          className={`flex items-center gap-6 ${index % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}
                        >
                          {" "}
                          <div className={`flex-1 ${index % 2 === 0 ? "text-right" : "text-left"}`}>
                            {" "}
                            <h4 className="text-lg font-semibold text-white">
                              {component.layer}
                            </h4>{" "}
                            <p className="text-sm text-slate-400 font-mono">
                              {component.tech}
                            </p>{" "}
                          </div>{" "}
                          <div
                            className="relative z-10 w-14 h-14 rounded-full flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: `${component.color}20`,
                              border: `2px solid ${component.color}`,
                            }}
                          >
                            {" "}
                            <component.icon
                              className="h-6 w-6"
                              style={{ color: component.color }}
                            />{" "}
                          </div>{" "}
                          <div className="flex-1" />{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
        <section>
          {" "}
          <div className="text-center mb-12">
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Competitive Positioning
            </h2>{" "}
            <p className="text-slate-400 text-lg">
              Why regulated organizations choose Halogate
            </p>{" "}
          </div>{" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {" "}
            {competitivePoints.map((point) => (
              <Card
                key={point.title}
                className="bg-gradient-to-br from-card to-background border-primary/30 text-white"
              >
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-start gap-3 mb-4">
                    {" "}
                    <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-1" />{" "}
                    <h3 className="text-lg font-semibold text-primary">{point.title}</h3>{" "}
                  </div>{" "}
                  <p className="text-slate-300 leading-relaxed">{point.description}</p>{" "}
                </CardContent>{" "}
              </Card>
            ))}
          </div>{" "}
        </section>{" "}
        <section className="text-center py-12">
          {" "}
          <Card className="bg-gradient-to-r from-primary/10 via-[#17B8A6]/10 to-primary/10 border-primary/30">
            {" "}
            <CardContent className="p-12">
              {" "}
              <h2 className="text-3xl font-bold text-white mb-4">Ready to Learn More?</h2>{" "}
              <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                {" "}
                Schedule a technical deep-dive with our team to explore how Halogate can accelerate
                your compliance program.
              </p>{" "}
              <div className="flex justify-center gap-4 flex-wrap">
                {" "}
                <Button
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
                  asChild
                >
                  <a href="/request-demo" data-testid="button-request-demo">
                    {" "}
                    Request Demo
                  </a>
                </Button>{" "}
                <Button
                  variant="outline"
                  size="lg"
                  className="border-primary/50 text-primary bg-transparent hover:bg-primary/10"
                  asChild
                >
                  <a href="/pricing" data-testid="button-view-pricing">
                    {" "}
                    View Pricing
                  </a>
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </section>{" "}
      </div>{" "}
      <footer className="border-t border-primary/20 py-8">
        {" "}
        <div className="max-w-7xl mx-auto px-6 text-center">
          {" "}
          <p className="text-slate-500 text-sm"> Halogate — Enterprise Compliance Platform</p>{" "}
        </div>{" "}
      </footer>{" "}
    </div>
  );
}
