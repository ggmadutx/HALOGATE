import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PublicLayout } from "@/components/public/PublicLayout";
import {
  Shield,
  CheckCircle2,
  Rocket,
  Network,
  Zap,
  TrendingUp,
  Users,
  Target,
  Building2,
  Globe,
  Link2,
  ArrowRight,
  FileCheck,
  Clock,
  Sparkles,
  Hexagon,
  Code,
  Database,
  Lock,
  Eye,
  GitBranch,
  Layers,
  MessageSquare,
  Mail,
  Calendar,
  DollarSign,
} from "lucide-react";
import { Link } from "wouter";
import { DuskNetworkStatusBoth } from "@/components/integrations/DuskNetworkStatus";

export default function DuskPartnership() {
  return (
    <PublicLayout breadcrumbs={[{ label: "Platform", href: "/product" }, { label: "Dusk Network Integration" }]}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8" data-testid="dusk-integration-page">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-lg border bg-gradient-to-br from-violet-600/20 via-purple-600/20 to-indigo-600/20 p-12" data-testid="section-hero">
          <div className="absolute inset-0 bg-grid-white/5" />
          <div className="relative space-y-6 text-center max-w-4xl mx-auto">
            <div className="flex justify-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-violet-500/20 border-2 border-violet-500/30">
                <Hexagon className="h-12 w-12 text-violet-400" />
              </div>
            </div>

            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent mb-3" data-testid="text-hero-title">
                Dusk Network Integration
              </h1>
              <p className="text-xl text-muted-foreground" data-testid="text-hero-subtitle">
                Compliance infrastructure for Dusk's privacy-first institutional blockchain
              </p>
            </div>

            <div className="flex flex-wrap gap-3 justify-center pt-4">
              <Badge className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 text-sm" data-testid="badge-ready">
                <Rocket className="h-4 w-4 mr-2" />
                Integration Available
              </Badge>
              <Badge variant="outline" className="bg-background/50 backdrop-blur-sm px-4 py-2 text-sm" data-testid="badge-chains">
                <Database className="h-4 w-4 mr-2" />
                27+ Chains Supported
              </Badge>
              <Badge variant="outline" className="bg-background/50 backdrop-blur-sm px-4 py-2 text-sm" data-testid="badge-controls">
                <Shield className="h-4 w-4 mr-2" />
                2,000+ Compliance Controls
              </Badge>
            </div>

            <div className="flex flex-wrap gap-3 justify-center pt-4">
              <Button size="lg" className="bg-violet-600 hover:bg-violet-700" asChild data-testid="button-request-demo">
                <Link href="/request-demo">
                  <Mail className="h-4 w-4 mr-2" />
                  Request Demo
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild data-testid="button-view-compliance">
                <Link href="/dusk-compliance">
                  View Compliance Details
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

      {/* Live Network Connection - Proof of Integration */}
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Network className="h-5 w-5 text-violet-500" />
          <h2 className="text-xl font-semibold">Live Network Integration</h2>
          <Badge variant="outline" className="text-xs border-green-500/50 text-green-400">
            Real-time Proof
          </Badge>
        </div>
        <DuskNetworkStatusBoth />
      </div>

      {/* Perfect Alignment Section */}
      <Card className="border-2 border-violet-500/30">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Target className="h-6 w-6 text-violet-500" />
            <CardTitle className="text-2xl">Why This Integration Works</CardTitle>
          </div>
          <CardDescription>
            Dusk's compliance-first architecture aligns with Halogate's enterprise-grade infrastructure
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Hexagon className="h-5 w-5 text-violet-500" />
                Dusk Network's Mission
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-violet-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Privacy-first institutional DeFi</p>
                    <p className="text-sm text-muted-foreground">Zero-knowledge proofs + compliance</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-violet-500 mt-0.5" />
                  <div>
                    <p className="font-medium">NPEX partnership: €300M+ securities</p>
                    <p className="text-sm text-muted-foreground">Regulated exchange for tokenized assets</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-violet-500 mt-0.5" />
                  <div>
                    <p className="font-medium">MiCA-ready infrastructure</p>
                    <p className="text-sm text-muted-foreground">Q1 2026: Dusk Pay launch</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-violet-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Cross-chain with Chainlink</p>
                    <p className="text-sm text-muted-foreground">CCIP for compliant asset movement</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-500" />
                Halogate's Capabilities
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium">MiCA Authorization Readiness</p>
                    <p className="text-sm text-muted-foreground">Automated workflows + documentation</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium">RWA compliance automation</p>
                    <p className="text-sm text-muted-foreground">Securities transfer + MTF requirements</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Privacy-preserving compliance</p>
                    <p className="text-sm text-muted-foreground">Cryptographic erasure + ZK-compatible</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Travel Rule: 6 providers integrated</p>
                    <p className="text-sm text-muted-foreground">VASP messaging for cross-chain</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20">
            <div className="flex items-center gap-3">
              <Sparkles className="h-6 w-6 text-violet-500" />
              <div>
                <p className="font-semibold">Perfect Market Timing</p>
                <p className="text-sm text-muted-foreground">
                  DuskEVM launching + Dusk Pay Q1 2026 + NPEX scaling = immediate need for compliance infrastructure
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integration Roadmap */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-500" />
            <CardTitle>Integration Roadmap</CardTitle>
          </div>
          <CardDescription>
            Phased approach to ecosystem integration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="phase1" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="phase1" data-testid="tab-phase1">Phase 1 (Months 1-2)</TabsTrigger>
              <TabsTrigger value="phase2" data-testid="tab-phase2">Phase 2 (Months 2-4)</TabsTrigger>
              <TabsTrigger value="phase3" data-testid="tab-phase3">Phase 3 (Month 4+)</TabsTrigger>
            </TabsList>

            <TabsContent value="phase1" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-blue-500/10 mt-1">
                    <Network className="h-5 w-5 text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Dusk Network Chain Integration</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Add Dusk mainnet and testnet to Halogate's 36 supported blockchains
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">RPC Endpoints</Badge>
                      <Badge variant="secondary" className="text-xs">Block Explorer API</Badge>
                      <Badge variant="secondary" className="text-xs">Transaction Monitoring</Badge>
                    </div>
                  </div>
                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20">✓ Complete</Badge>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-violet-500/10 mt-1">
                    <Eye className="h-5 w-5 text-violet-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Wallet Address Risk Scoring</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Real-time risk assessment for Dusk wallets and transactions
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">AML Screening</Badge>
                      <Badge variant="secondary" className="text-xs">Risk Scoring</Badge>
                      <Badge variant="secondary" className="text-xs">Sanctions Check</Badge>
                    </div>
                  </div>
                  <Badge variant="outline">Ready</Badge>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-purple-500/10 mt-1">
                    <FileCheck className="h-5 w-5 text-purple-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Documentation & Demo</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Integration guides, API documentation, and live demo environment
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">Dev Docs</Badge>
                      <Badge variant="secondary" className="text-xs">API Reference</Badge>
                      <Badge variant="secondary" className="text-xs">Demo Dashboard</Badge>
                    </div>
                  </div>
                  <Badge variant="outline">Ready</Badge>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="phase2" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-indigo-500/10 mt-1">
                    <Code className="h-5 w-5 text-indigo-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">DuskEVM Smart Contract Analysis</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Automated compliance checks and audit prep for smart contracts
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">Vulnerability Detection</Badge>
                      <Badge variant="secondary" className="text-xs">Privacy Impact</Badge>
                      <Badge variant="secondary" className="text-xs">Compliance Scoring</Badge>
                    </div>
                  </div>
                  <Badge variant="outline">Planned</Badge>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-amber-500/10 mt-1">
                    <Building2 className="h-5 w-5 text-amber-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">NPEX Compliance Module</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Specialized workflows for tokenized securities and MTF requirements
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">Securities Transfer</Badge>
                      <Badge variant="secondary" className="text-xs">MiFID II Reporting</Badge>
                      <Badge variant="secondary" className="text-xs">Investor Verification</Badge>
                    </div>
                  </div>
                  <Badge variant="outline">Planned</Badge>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-cyan-500/10 mt-1">
                    <Lock className="h-5 w-5 text-cyan-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Citadel Identity Integration</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Privacy-preserving KYC with anonymous verification support
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">Anonymous Proofs</Badge>
                      <Badge variant="secondary" className="text-xs">Age Verification</Badge>
                      <Badge variant="secondary" className="text-xs">Jurisdiction Checks</Badge>
                    </div>
                  </div>
                  <Badge variant="outline">Planned</Badge>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="phase3" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-green-500/10 mt-1">
                    <Users className="h-5 w-5 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Ecosystem Partnership Launch</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Official compliance partner status with joint go-to-market
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">Co-Marketing</Badge>
                      <Badge variant="secondary" className="text-xs">Docs Integration</Badge>
                      <Badge variant="secondary" className="text-xs">Developer Workshops</Badge>
                    </div>
                  </div>
                  <Badge variant="outline">Planned</Badge>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-orange-500/10 mt-1">
                    <Layers className="h-5 w-5 text-orange-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Embedded Compliance SDK</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Drop-in compliance components for DuskEVM dApps
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">React Components</Badge>
                      <Badge variant="secondary" className="text-xs">Compliance Hooks</Badge>
                      <Badge variant="secondary" className="text-xs">API Client</Badge>
                    </div>
                  </div>
                  <Badge variant="outline">Planned</Badge>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg border bg-muted/30">
                  <div className="p-2 rounded-lg bg-red-500/10 mt-1">
                    <DollarSign className="h-5 w-5 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">Ecosystem Pricing Program</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Discounted compliance infrastructure for Dusk ecosystem
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="text-xs">Volume Discounts</Badge>
                      <Badge variant="secondary" className="text-xs">Startup Credits</Badge>
                      <Badge variant="secondary" className="text-xs">Enterprise Packages</Badge>
                    </div>
                  </div>
                  <Badge variant="outline">Planned</Badge>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Value Proposition */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <CardTitle>Value for Dusk Network</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Accelerate Developer Onboarding</p>
                <p className="text-xs text-muted-foreground">Express Mode: Compliance in &lt;30 minutes</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Institutional Credibility</p>
                <p className="text-xs text-muted-foreground">"Compliance infrastructure powered by Halogate"</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">NPEX Partnership Enhancement</p>
                <p className="text-xs text-muted-foreground">Support €300M+ securities platform</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Ecosystem Differentiation</p>
                <p className="text-xs text-muted-foreground">Only blockchain with turnkey compliance</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-violet-500" />
              <CardTitle>Value for Halogate</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-violet-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Strategic Market Positioning</p>
                <p className="text-xs text-muted-foreground">First compliance platform for institutional DeFi</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-violet-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Access to Institutional Pipeline</p>
                <p className="text-xs text-muted-foreground">NPEX relationship → banks, asset managers</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-violet-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Technology Validation</p>
                <p className="text-xs text-muted-foreground">Showcase privacy-preserving compliance</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-violet-500 mt-0.5" />
              <div>
                <p className="font-medium text-sm">Network Effects</p>
                <p className="text-xs text-muted-foreground">Every Dusk dApp = potential customer</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Technical Architecture */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-cyan-500" />
            <CardTitle>Technical Architecture</CardTitle>
          </div>
          <CardDescription>
            How Halogate integrates with Dusk Network ecosystem
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 rounded-lg border bg-muted/30">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Database className="h-4 w-4 text-blue-500" />
                Chain Connectivity Layer
              </h4>
              <div className="grid md:grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="font-medium mb-1">Dusk RPC Integration</p>
                  <p className="text-xs text-muted-foreground">Direct blockchain data access via JSON-RPC</p>
                </div>
                <div>
                  <p className="font-medium mb-1">Block Explorer API</p>
                  <p className="text-xs text-muted-foreground">Transaction verification and history</p>
                </div>
                <div>
                  <p className="font-medium mb-1">WebSocket Streaming</p>
                  <p className="text-xs text-muted-foreground">Real-time event monitoring</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border bg-muted/30">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-500" />
                Compliance Automation Engine
              </h4>
              <div className="grid md:grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="font-medium mb-1">Risk Assessment AI</p>
                  <p className="text-xs text-muted-foreground">ML-powered transaction screening</p>
                </div>
                <div>
                  <p className="font-medium mb-1">Policy Automation</p>
                  <p className="text-xs text-muted-foreground">Auto-generate compliance docs</p>
                </div>
                <div>
                  <p className="font-medium mb-1">Real-time Monitoring</p>
                  <p className="text-xs text-muted-foreground">Continuous compliance scoring</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg border bg-muted/30">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Lock className="h-4 w-4 text-violet-500" />
                Privacy-Preserving Layer
              </h4>
              <div className="grid md:grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="font-medium mb-1">Cryptographic Erasure</p>
                  <p className="text-xs text-muted-foreground">Secure key-based data destruction</p>
                </div>
                <div>
                  <p className="font-medium mb-1">ZK-Compatible</p>
                  <p className="text-xs text-muted-foreground">Works with Dusk's ZK proofs</p>
                </div>
                <div>
                  <p className="font-medium mb-1">Citadel Integration</p>
                  <p className="text-xs text-muted-foreground">Anonymous identity verification</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call to Action */}
      <Card className="border-2 border-violet-500/30 bg-gradient-to-br from-violet-500/5 to-purple-500/5">
        <CardContent className="p-8">
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold">Let's Build Compliant DeFi Together</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We've already integrated Dusk Network into our platform. Ready for a demo or
                technical deep dive whenever you are.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" className="bg-violet-600 hover:bg-violet-700" asChild data-testid="button-schedule-demo">
                <Link href="/request-demo?source=dusk-partnership">
                  <Calendar className="h-5 w-5 mr-2" />
                  Schedule Demo
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild data-testid="button-contact-team">
                <Link href="/contact?subject=dusk-partnership">
                  <Mail className="h-5 w-5 mr-2" />
                  Contact Partnership Team
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild data-testid="button-view-compliance-features">
                <Link href="/dusk-compliance">
                  <FileCheck className="h-5 w-5 mr-2" />
                  View Compliance Features
                </Link>
              </Button>
            </div>

            <div className="pt-6 border-t">
              <div className="grid md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-violet-500 mb-1">✓ Ready</div>
                  <p className="text-sm text-muted-foreground">Dusk integration live</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-purple-500 mb-1">36+</div>
                  <p className="text-sm text-muted-foreground">Blockchains supported</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-indigo-500 mb-1">Q1 2026</div>
                  <p className="text-sm text-muted-foreground">Perfect timing for launch</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      </div>
    </PublicLayout>
  );
}
